"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaterialService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
class MaterialService {
    constructor() {
        this.materialLogger = logger_1.logger.child({ module: 'material' });
        this.pool = database_1.pool;
    }
    // Create new material
    async createMaterial(userId, materialData) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Verify project ownership
            const projectResult = await client.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [materialData.projectId, userId]);
            if (projectResult.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            // Verify phase belongs to project if provided
            if (materialData.phaseId) {
                const phaseResult = await client.query('SELECT id FROM phases WHERE id = $1 AND project_id = $2', [materialData.phaseId, materialData.projectId]);
                if (phaseResult.rows.length === 0) {
                    throw new Error('Fase não encontrada para este projeto');
                }
            }
            // Create material
            const materialResult = await client.query(`
        INSERT INTO materials (
          project_id, phase_id, name, category, quantity, unit, unit_price, 
          total_price, purchase_date, status, supplier, receipt_photo_url, 
          ocr_confidence, notes
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING id, project_id, phase_id, name, category, quantity, unit, 
                  unit_price, total_price, purchase_date, status, supplier, 
                  receipt_photo_url, ocr_confidence, notes, created_at, updated_at
      `, [
                materialData.projectId,
                materialData.phaseId || null,
                materialData.name,
                materialData.category,
                materialData.quantity,
                materialData.unit,
                materialData.unitPrice,
                materialData.totalPrice,
                materialData.purchaseDate,
                'bought', // Default status for new materials
                materialData.supplier || null,
                materialData.receiptPhotoUrl || null,
                materialData.ocrConfidence || null,
                materialData.notes || null
            ]);
            const material = this.mapMaterialFromDb(materialResult.rows[0]);
            // Create expense record
            await this.createMaterialExpense(materialData, material.id, client);
            await client.query('COMMIT');
            this.materialLogger.info('Material created successfully', {
                materialId: material.id,
                projectId: materialData.projectId,
                userId,
                materialName: material.name,
                operation: 'CREATE_MATERIAL'
            });
            return material;
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.materialLogger.error('Material creation failed', {
                projectId: materialData.projectId,
                userId,
                error: error.message,
                operation: 'CREATE_MATERIAL'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Create multiple materials from OCR results
    async createMaterialsFromOCR(userId, projectId, ocrMaterials, receiptPhotoUrl, supplier) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Verify project ownership
            const projectResult = await client.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (projectResult.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const createdMaterials = [];
            for (const ocrMaterial of ocrMaterials) {
                // Auto-categorize material if not provided
                const category = ocrMaterial.category || await this.categorizeMaterial(ocrMaterial.name);
                const materialResult = await client.query(`
          INSERT INTO materials (
            project_id, name, category, quantity, unit, unit_price, 
            total_price, purchase_date, status, supplier, receipt_photo_url, 
            ocr_confidence
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          RETURNING id, project_id, phase_id, name, category, quantity, unit, 
                    unit_price, total_price, purchase_date, status, supplier, 
                    receipt_photo_url, ocr_confidence, notes, created_at, updated_at
        `, [
                    projectId,
                    ocrMaterial.name,
                    category,
                    ocrMaterial.quantity,
                    ocrMaterial.unit,
                    ocrMaterial.unitPrice,
                    ocrMaterial.totalPrice,
                    new Date(), // Current date as purchase date
                    'bought',
                    supplier || null,
                    receiptPhotoUrl,
                    ocrMaterial.confidence
                ]);
                const material = this.mapMaterialFromDb(materialResult.rows[0]);
                createdMaterials.push(material);
                // Create expense record
                await this.createMaterialExpense({
                    projectId,
                    name: material.name,
                    category: material.category,
                    quantity: material.quantity,
                    unit: material.unit,
                    unitPrice: material.unitPrice,
                    totalPrice: material.totalPrice,
                    purchaseDate: material.purchaseDate,
                    supplier: material.supplier
                }, material.id, client);
            }
            await client.query('COMMIT');
            this.materialLogger.info('Materials created from OCR successfully', {
                materialCount: createdMaterials.length,
                projectId,
                userId,
                receiptPhotoUrl,
                operation: 'CREATE_MATERIALS_FROM_OCR'
            });
            return createdMaterials;
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.materialLogger.error('OCR materials creation failed', {
                projectId,
                userId,
                error: error.message,
                operation: 'CREATE_MATERIALS_FROM_OCR'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Get material by ID
    async getMaterialById(materialId, userId) {
        try {
            const result = await this.pool.query(`
        SELECT m.id, m.project_id, m.phase_id, m.name, m.category, m.quantity, 
               m.unit, m.unit_price, m.total_price, m.purchase_date, m.status, 
               m.supplier, m.receipt_photo_url, m.ocr_confidence, m.notes, 
               m.created_at, m.updated_at
        FROM materials m
        JOIN projects p ON p.id = m.project_id
        WHERE m.id = $1 AND p.user_id = $2
      `, [materialId, userId]);
            if (result.rows.length === 0) {
                return null;
            }
            return this.mapMaterialFromDb(result.rows[0]);
        }
        catch (error) {
            this.materialLogger.error('Error fetching material by ID', {
                materialId,
                userId,
                error: error.message,
                operation: 'GET_MATERIAL'
            });
            throw error;
        }
    }
    // Get material with detailed information
    async getMaterialWithDetails(materialId, userId) {
        try {
            const result = await this.pool.query(`
        SELECT m.id, m.project_id, m.phase_id, m.name, m.category, m.quantity, 
               m.unit, m.unit_price, m.total_price, m.purchase_date, m.status, 
               m.supplier, m.receipt_photo_url, m.ocr_confidence, m.notes, 
               m.created_at, m.updated_at,
               mc.name as category_name, mc.icon as category_icon, mc.color as category_color,
               ph.name as phase_name, ph.phase_order
        FROM materials m
        JOIN projects p ON p.id = m.project_id
        LEFT JOIN material_categories mc ON mc.name = m.category
        LEFT JOIN phases ph ON ph.id = m.phase_id
        WHERE m.id = $1 AND p.user_id = $2
      `, [materialId, userId]);
            if (result.rows.length === 0) {
                return null;
            }
            const row = result.rows[0];
            const material = this.mapMaterialFromDb(row);
            return {
                ...material,
                categoryInfo: row.category_name ? {
                    name: row.category_name,
                    icon: row.category_icon,
                    color: row.category_color
                } : undefined,
                phaseInfo: row.phase_name ? {
                    name: row.phase_name,
                    order: row.phase_order
                } : undefined
            };
        }
        catch (error) {
            this.materialLogger.error('Error fetching material with details', {
                materialId,
                userId,
                error: error.message,
                operation: 'GET_MATERIAL_DETAILS'
            });
            throw error;
        }
    }
    // Get materials with filtering and pagination
    async getMaterials(userId, queryParams) {
        try {
            // Verify project ownership first
            const projectResult = await this.pool.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [queryParams.projectId, userId]);
            if (projectResult.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const { projectId, category, status, phaseId, supplier, startDate, endDate, page, limit, sortBy, sortOrder, search } = queryParams;
            const offset = (page - 1) * limit;
            // Build WHERE clause
            const conditions = ['p.user_id = $1', 'm.project_id = $2'];
            const values = [userId, projectId];
            let paramCount = 3;
            if (category) {
                conditions.push(`m.category = $${paramCount}`);
                values.push(category);
                paramCount++;
            }
            if (status) {
                conditions.push(`m.status = $${paramCount}`);
                values.push(status);
                paramCount++;
            }
            if (phaseId) {
                conditions.push(`m.phase_id = $${paramCount}`);
                values.push(phaseId);
                paramCount++;
            }
            if (supplier) {
                conditions.push(`m.supplier ILIKE $${paramCount}`);
                values.push(`%${supplier}%`);
                paramCount++;
            }
            if (startDate) {
                conditions.push(`m.purchase_date >= $${paramCount}`);
                values.push(startDate);
                paramCount++;
            }
            if (endDate) {
                conditions.push(`m.purchase_date <= $${paramCount}`);
                values.push(endDate);
                paramCount++;
            }
            if (search) {
                conditions.push(`(m.name ILIKE $${paramCount} OR m.category ILIKE $${paramCount} OR m.supplier ILIKE $${paramCount})`);
                values.push(`%${search}%`);
                paramCount++;
            }
            const whereClause = conditions.join(' AND ');
            // Build ORDER BY clause
            const orderByMap = {
                name: 'm.name',
                purchaseDate: 'm.purchase_date',
                totalPrice: 'm.total_price',
                createdAt: 'm.created_at'
            };
            const orderBy = `${orderByMap[sortBy]} ${sortOrder.toUpperCase()}`;
            // Get total count
            const countResult = await this.pool.query(`
        SELECT COUNT(*) as total 
        FROM materials m
        JOIN projects p ON p.id = m.project_id
        WHERE ${whereClause}
      `, values.slice(0, paramCount - 1));
            const total = parseInt(countResult.rows[0].total);
            // Get materials
            const materialsResult = await this.pool.query(`
        SELECT m.id, m.project_id, m.phase_id, m.name, m.category, m.quantity, 
               m.unit, m.unit_price, m.total_price, m.purchase_date, m.status, 
               m.supplier, m.receipt_photo_url, m.ocr_confidence, m.notes, 
               m.created_at, m.updated_at,
               mc.name as category_name, mc.icon as category_icon, mc.color as category_color,
               ph.name as phase_name, ph.phase_order
        FROM materials m
        JOIN projects p ON p.id = m.project_id
        LEFT JOIN material_categories mc ON mc.name = m.category
        LEFT JOIN phases ph ON ph.id = m.phase_id
        WHERE ${whereClause}
        ORDER BY ${orderBy}
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `, [...values.slice(0, paramCount - 1), limit, offset]);
            const materials = materialsResult.rows.map(row => {
                const material = this.mapMaterialFromDb(row);
                return {
                    ...material,
                    categoryInfo: row.category_name ? {
                        name: row.category_name,
                        icon: row.category_icon,
                        color: row.category_color
                    } : undefined,
                    phaseInfo: row.phase_name ? {
                        name: row.phase_name,
                        order: row.phase_order
                    } : undefined
                };
            });
            const pagination = {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            };
            return { materials, pagination };
        }
        catch (error) {
            this.materialLogger.error('Error fetching materials', {
                projectId: queryParams.projectId,
                userId,
                error: error.message,
                operation: 'GET_MATERIALS'
            });
            throw error;
        }
    }
    // Update material
    async updateMaterial(materialId, userId, updateData) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Verify material ownership
            const ownershipResult = await client.query(`
        SELECT m.id, m.project_id, m.total_price as old_total_price
        FROM materials m
        JOIN projects p ON p.id = m.project_id
        WHERE m.id = $1 AND p.user_id = $2
      `, [materialId, userId]);
            if (ownershipResult.rows.length === 0) {
                throw new Error('Material não encontrado');
            }
            const oldTotalPrice = ownershipResult.rows[0].old_total_price;
            const projectId = ownershipResult.rows[0].project_id;
            // Build dynamic update query
            const fields = [];
            const values = [];
            let paramCount = 1;
            Object.entries(updateData).forEach(([key, value]) => {
                if (value !== undefined) {
                    const dbField = this.mapFieldToDb(key);
                    fields.push(`${dbField} = $${paramCount}`);
                    values.push(value);
                    paramCount++;
                }
            });
            if (fields.length === 0) {
                throw new Error('Nenhum campo para atualizar');
            }
            fields.push('updated_at = NOW()');
            values.push(materialId);
            const query = `
        UPDATE materials 
        SET ${fields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING id, project_id, phase_id, name, category, quantity, unit, 
                  unit_price, total_price, purchase_date, status, supplier, 
                  receipt_photo_url, ocr_confidence, notes, created_at, updated_at
      `;
            const result = await client.query(query, values);
            const updatedMaterial = this.mapMaterialFromDb(result.rows[0]);
            // Update expense record if total price changed
            if (updateData.totalPrice && updateData.totalPrice !== oldTotalPrice) {
                await client.query(`
          UPDATE expenses 
          SET amount = $1, updated_at = NOW()
          WHERE material_id = $2
        `, [updateData.totalPrice, materialId]);
            }
            await client.query('COMMIT');
            this.materialLogger.info('Material updated successfully', {
                materialId,
                userId,
                updatedFields: Object.keys(updateData),
                operation: 'UPDATE_MATERIAL'
            });
            return updatedMaterial;
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.materialLogger.error('Material update failed', {
                materialId,
                userId,
                error: error.message,
                operation: 'UPDATE_MATERIAL'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Delete material
    async deleteMaterial(materialId, userId) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Verify material ownership
            const materialResult = await client.query(`
        SELECT m.id, m.name, m.project_id
        FROM materials m
        JOIN projects p ON p.id = m.project_id
        WHERE m.id = $1 AND p.user_id = $2
      `, [materialId, userId]);
            if (materialResult.rows.length === 0) {
                throw new Error('Material não encontrado');
            }
            const materialName = materialResult.rows[0].name;
            const projectId = materialResult.rows[0].project_id;
            // Delete material (cascade will handle related expense)
            await client.query('DELETE FROM materials WHERE id = $1', [materialId]);
            await client.query('COMMIT');
            this.materialLogger.info('Material deleted successfully', {
                materialId,
                materialName,
                projectId,
                userId,
                operation: 'DELETE_MATERIAL'
            });
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.materialLogger.error('Material deletion failed', {
                materialId,
                userId,
                error: error.message,
                operation: 'DELETE_MATERIAL'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Bulk update materials
    async bulkUpdateMaterials(userId, bulkUpdate) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            let success = 0;
            let failed = 0;
            const errors = [];
            for (const materialId of bulkUpdate.materialIds) {
                try {
                    // Verify material ownership
                    const ownershipResult = await client.query(`
            SELECT m.id
            FROM materials m
            JOIN projects p ON p.id = m.project_id
            WHERE m.id = $1 AND p.user_id = $2
          `, [materialId, userId]);
                    if (ownershipResult.rows.length === 0) {
                        errors.push(`Material ${materialId}: não encontrado`);
                        failed++;
                        continue;
                    }
                    // Perform operation
                    switch (bulkUpdate.operation) {
                        case 'updateStatus':
                            if (bulkUpdate.data?.status) {
                                await client.query('UPDATE materials SET status = $1, updated_at = NOW() WHERE id = $2', [bulkUpdate.data.status, materialId]);
                            }
                            break;
                        case 'updatePhase':
                            if (bulkUpdate.data?.phaseId) {
                                await client.query('UPDATE materials SET phase_id = $1, updated_at = NOW() WHERE id = $2', [bulkUpdate.data.phaseId, materialId]);
                            }
                            break;
                        case 'delete':
                            await client.query('DELETE FROM materials WHERE id = $1', [materialId]);
                            break;
                    }
                    success++;
                }
                catch (error) {
                    errors.push(`Material ${materialId}: ${error.message}`);
                    failed++;
                }
            }
            await client.query('COMMIT');
            this.materialLogger.info('Bulk material update completed', {
                operation: bulkUpdate.operation,
                totalMaterials: bulkUpdate.materialIds.length,
                success,
                failed,
                userId,
                operation: 'BULK_UPDATE_MATERIALS'
            });
            return { success, failed, errors };
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.materialLogger.error('Bulk material update failed', {
                userId,
                error: error.message,
                operation: 'BULK_UPDATE_MATERIALS'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Get material statistics for a project
    async getProjectMaterialStatistics(projectId, userId) {
        try {
            // Verify project ownership
            const projectResult = await this.pool.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (projectResult.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const [totalResult, statusResult, categoryResult, supplierResult, recentResult] = await Promise.all([
                // Total materials and value
                this.pool.query(`
          SELECT COUNT(*) as total_materials, COALESCE(SUM(total_price), 0) as total_value
          FROM materials WHERE project_id = $1
        `, [projectId]),
                // Materials by status
                this.pool.query(`
          SELECT status, COUNT(*) as count, COALESCE(SUM(total_price), 0) as value
          FROM materials WHERE project_id = $1
          GROUP BY status
        `, [projectId]),
                // Materials by category
                this.pool.query(`
          SELECT category, COUNT(*) as count, COALESCE(SUM(total_price), 0) as value
          FROM materials WHERE project_id = $1
          GROUP BY category
          ORDER BY value DESC
        `, [projectId]),
                // Top suppliers
                this.pool.query(`
          SELECT supplier, COUNT(*) as count, COALESCE(SUM(total_price), 0) as value
          FROM materials 
          WHERE project_id = $1 AND supplier IS NOT NULL
          GROUP BY supplier
          ORDER BY value DESC
          LIMIT 5
        `, [projectId]),
                // Recent purchases
                this.pool.query(`
          SELECT id, name, total_price, purchase_date
          FROM materials 
          WHERE project_id = $1
          ORDER BY purchase_date DESC
          LIMIT 10
        `, [projectId])
            ]);
            const totalStats = totalResult.rows[0];
            const totalValue = parseFloat(totalStats.total_value);
            // Process status statistics
            const materialsByStatus = {
                planned: { count: 0, value: 0 },
                bought: { count: 0, value: 0 },
                used: { count: 0, value: 0 }
            };
            statusResult.rows.forEach(row => {
                materialsByStatus[row.status] = {
                    count: parseInt(row.count),
                    value: parseFloat(row.value)
                };
            });
            // Process category statistics
            const materialsByCategory = categoryResult.rows.map(row => ({
                category: row.category,
                count: parseInt(row.count),
                value: parseFloat(row.value),
                percentage: totalValue > 0 ? (parseFloat(row.value) / totalValue) * 100 : 0
            }));
            // Process supplier statistics
            const topSuppliers = supplierResult.rows.map(row => ({
                supplier: row.supplier,
                count: parseInt(row.count),
                value: parseFloat(row.value)
            }));
            // Process recent purchases
            const recentPurchases = recentResult.rows.map(row => ({
                id: row.id,
                name: row.name,
                totalPrice: parseFloat(row.total_price),
                purchaseDate: new Date(row.purchase_date)
            }));
            // Generate smart alerts (simplified version)
            const lowStockAlerts = [];
            const excessMaterials = [];
            return {
                totalMaterials: parseInt(totalStats.total_materials),
                totalValue,
                materialsByStatus,
                materialsByCategory,
                topSuppliers,
                recentPurchases,
                lowStockAlerts,
                excessMaterials
            };
        }
        catch (error) {
            this.materialLogger.error('Error calculating material statistics', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_MATERIAL_STATISTICS'
            });
            throw error;
        }
    }
    // Get material categories
    async getMaterialCategories() {
        try {
            const result = await this.pool.query(`
        SELECT id, name, icon, color, keywords, created_at
        FROM material_categories
        ORDER BY name
      `);
            return result.rows.map(row => ({
                id: row.id,
                name: row.name,
                icon: row.icon,
                color: row.color,
                keywords: row.keywords,
                createdAt: new Date(row.created_at)
            }));
        }
        catch (error) {
            this.materialLogger.error('Error fetching material categories', {
                error: error.message,
                operation: 'GET_MATERIAL_CATEGORIES'
            });
            throw error;
        }
    }
    // Auto-categorize material based on name
    async categorizeMaterial(materialName) {
        try {
            const result = await this.pool.query(`
        SELECT name, keywords
        FROM material_categories
        ORDER BY 
          CASE 
            WHEN $1 ILIKE ANY(keywords) THEN 1
            ELSE 2
          END,
          name
        LIMIT 1
      `, [materialName.toLowerCase()]);
            if (result.rows.length === 0) {
                return 'Outros';
            }
            const category = result.rows[0];
            const keywords = category.keywords;
            // Check if material name contains any keywords
            const materialLower = materialName.toLowerCase();
            const hasKeyword = keywords.some(keyword => materialLower.includes(keyword.toLowerCase()));
            return hasKeyword ? category.name : 'Outros';
        }
        catch (error) {
            this.materialLogger.warn('Error categorizing material, using default', {
                materialName,
                error: error.message
            });
            return 'Outros';
        }
    }
    // Create expense record for material
    async createMaterialExpense(materialData, materialId, client) {
        await client.query(`
      INSERT INTO expenses (
        project_id, material_id, category, description, amount, 
        expense_date, supplier
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [
            materialData.projectId,
            materialId,
            materialData.category,
            `Material: ${materialData.name}`,
            materialData.totalPrice,
            materialData.purchaseDate,
            materialData.supplier || null
        ]);
    }
    // Helper methods
    mapMaterialFromDb(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            phaseId: row.phase_id,
            name: row.name,
            category: row.category,
            quantity: parseFloat(row.quantity),
            unit: row.unit,
            unitPrice: parseFloat(row.unit_price),
            totalPrice: parseFloat(row.total_price),
            purchaseDate: new Date(row.purchase_date),
            status: row.status,
            supplier: row.supplier,
            receiptPhotoUrl: row.receipt_photo_url,
            ocrConfidence: row.ocr_confidence ? parseFloat(row.ocr_confidence) : undefined,
            notes: row.notes,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
        };
    }
    mapFieldToDb(field) {
        const fieldMap = {
            projectId: 'project_id',
            phaseId: 'phase_id',
            unitPrice: 'unit_price',
            totalPrice: 'total_price',
            purchaseDate: 'purchase_date',
            receiptPhotoUrl: 'receipt_photo_url',
            ocrConfidence: 'ocr_confidence'
        };
        return fieldMap[field] || field;
    }
}
exports.MaterialService = MaterialService;
exports.default = new MaterialService();
//# sourceMappingURL=material.js.map