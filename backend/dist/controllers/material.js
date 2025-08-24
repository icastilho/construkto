"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaterialController = void 0;
const material_1 = require("../services/material");
const logger_1 = require("../utils/logger");
class MaterialController {
    constructor() {
        this.materialLogger = logger_1.logger.child({ module: 'material-controller' });
    }
    // Create new material
    async createMaterial(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const materialData = request.body;
            const material = await material_1.materialService.createMaterial(request.user.id, materialData);
            this.materialLogger.info('Material created successfully', {
                materialId: material.id,
                projectId: materialData.projectId,
                userId: request.user.id,
                materialName: material.name,
                operation: 'CREATE_MATERIAL'
            });
            reply.status(201).send({
                success: true,
                data: material,
                message: 'Material criado com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Material creation failed', {
                projectId: request.body.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'CREATE_MATERIAL'
            });
            throw error;
        }
    }
    // Create materials from OCR results
    async createMaterialsFromOCR(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId, materials, receiptPhotoUrl, supplier } = request.body;
            if (!materials || materials.length === 0) {
                return reply.status(400).send({
                    success: false,
                    message: 'Nenhum material fornecido'
                });
            }
            const createdMaterials = await material_1.materialService.createMaterialsFromOCR(request.user.id, projectId, materials, receiptPhotoUrl, supplier);
            this.materialLogger.info('Materials created from OCR successfully', {
                materialCount: createdMaterials.length,
                projectId,
                userId: request.user.id,
                receiptPhotoUrl,
                operation: 'CREATE_MATERIALS_FROM_OCR'
            });
            reply.status(201).send({
                success: true,
                data: createdMaterials,
                message: `${createdMaterials.length} materiais criados com sucesso a partir do OCR`
            });
        }
        catch (error) {
            this.materialLogger.error('OCR materials creation failed', {
                projectId: request.body.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'CREATE_MATERIALS_FROM_OCR'
            });
            throw error;
        }
    }
    // Get material by ID
    async getMaterial(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { id: materialId } = request.params;
            const material = await material_1.materialService.getMaterialById(materialId, request.user.id);
            if (!material) {
                return reply.status(404).send({
                    success: false,
                    message: 'Material não encontrado'
                });
            }
            reply.status(200).send({
                success: true,
                data: material,
                message: 'Material obtido com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Get material failed', {
                materialId: request.params.id,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_MATERIAL'
            });
            throw error;
        }
    }
    // Get material with detailed information
    async getMaterialDetails(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { id: materialId } = request.params;
            const materialDetails = await material_1.materialService.getMaterialWithDetails(materialId, request.user.id);
            if (!materialDetails) {
                return reply.status(404).send({
                    success: false,
                    message: 'Material não encontrado'
                });
            }
            reply.status(200).send({
                success: true,
                data: materialDetails,
                message: 'Detalhes do material obtidos com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Get material details failed', {
                materialId: request.params.id,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_MATERIAL_DETAILS'
            });
            throw error;
        }
    }
    // Get materials with filtering and pagination
    async getMaterials(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const queryParams = request.query;
            const result = await material_1.materialService.getMaterials(request.user.id, queryParams);
            reply.status(200).send({
                success: true,
                data: result.materials,
                pagination: result.pagination,
                message: 'Materiais obtidos com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Get materials failed', {
                projectId: request.query.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_MATERIALS'
            });
            throw error;
        }
    }
    // Update material
    async updateMaterial(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { id: materialId } = request.params;
            const updateData = request.body;
            const updatedMaterial = await material_1.materialService.updateMaterial(materialId, request.user.id, updateData);
            this.materialLogger.info('Material updated successfully', {
                materialId,
                userId: request.user.id,
                updatedFields: Object.keys(updateData),
                operation: 'UPDATE_MATERIAL'
            });
            reply.status(200).send({
                success: true,
                data: updatedMaterial,
                message: 'Material atualizado com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Material update failed', {
                materialId: request.params.id,
                userId: request.user?.id,
                error: error.message,
                operation: 'UPDATE_MATERIAL'
            });
            throw error;
        }
    }
    // Delete material
    async deleteMaterial(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { id: materialId } = request.params;
            await material_1.materialService.deleteMaterial(materialId, request.user.id);
            this.materialLogger.info('Material deleted successfully', {
                materialId,
                userId: request.user.id,
                operation: 'DELETE_MATERIAL'
            });
            reply.status(200).send({
                success: true,
                message: 'Material excluído com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Material deletion failed', {
                materialId: request.params.id,
                userId: request.user?.id,
                error: error.message,
                operation: 'DELETE_MATERIAL'
            });
            throw error;
        }
    }
    // Bulk update materials
    async bulkUpdateMaterials(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const bulkUpdate = request.body;
            const result = await material_1.materialService.bulkUpdateMaterials(request.user.id, bulkUpdate);
            this.materialLogger.info('Bulk material update completed', {
                operation: bulkUpdate.operation,
                totalMaterials: bulkUpdate.materialIds.length,
                success: result.success,
                failed: result.failed,
                userId: request.user.id,
                operation: 'BULK_UPDATE_MATERIALS'
            });
            const statusCode = result.failed > 0 ? 207 : 200; // 207 Multi-Status if some failed
            reply.status(statusCode).send({
                success: result.failed === 0,
                data: {
                    success: result.success,
                    failed: result.failed,
                    errors: result.errors
                },
                message: result.failed === 0
                    ? `${result.success} materiais atualizados com sucesso`
                    : `${result.success} materiais atualizados, ${result.failed} falharam`
            });
        }
        catch (error) {
            this.materialLogger.error('Bulk material update failed', {
                userId: request.user?.id,
                error: error.message,
                operation: 'BULK_UPDATE_MATERIALS'
            });
            throw error;
        }
    }
    // Get project material statistics
    async getProjectMaterialStatistics(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            const statistics = await material_1.materialService.getProjectMaterialStatistics(projectId, request.user.id);
            reply.status(200).send({
                success: true,
                data: statistics,
                message: 'Estatísticas de materiais obtidas com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Get material statistics failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_MATERIAL_STATISTICS'
            });
            throw error;
        }
    }
    // Get material categories
    async getMaterialCategories(request, reply) {
        try {
            const categories = await material_1.materialService.getMaterialCategories();
            reply.status(200).send({
                success: true,
                data: categories,
                message: 'Categorias de materiais obtidas com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Get material categories failed', {
                error: error.message,
                operation: 'GET_MATERIAL_CATEGORIES'
            });
            throw error;
        }
    }
    // Update material status (quick action)
    async updateMaterialStatus(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { id: materialId } = request.params;
            const { status } = request.body;
            const updatedMaterial = await material_1.materialService.updateMaterial(materialId, request.user.id, { status });
            this.materialLogger.info('Material status updated successfully', {
                materialId,
                userId: request.user.id,
                newStatus: status,
                operation: 'UPDATE_MATERIAL_STATUS'
            });
            reply.status(200).send({
                success: true,
                data: updatedMaterial,
                message: 'Status do material atualizado com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Material status update failed', {
                materialId: request.params.id,
                userId: request.user?.id,
                error: error.message,
                operation: 'UPDATE_MATERIAL_STATUS'
            });
            throw error;
        }
    }
    // Get materials by project (simplified endpoint)
    async getProjectMaterials(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            const queryParams = {
                ...request.query,
                projectId
            };
            const result = await material_1.materialService.getMaterials(request.user.id, queryParams);
            reply.status(200).send({
                success: true,
                data: result.materials,
                pagination: result.pagination,
                message: 'Materiais do projeto obtidos com sucesso'
            });
        }
        catch (error) {
            this.materialLogger.error('Get project materials failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_PROJECT_MATERIALS'
            });
            throw error;
        }
    }
    // Health check for material service
    async healthCheck(request, reply) {
        try {
            // Basic health check - could be expanded to check database connectivity
            reply.status(200).send({
                success: true,
                data: {
                    service: 'material',
                    status: 'healthy',
                    timestamp: new Date().toISOString()
                },
                message: 'Serviço de materiais funcionando'
            });
        }
        catch (error) {
            reply.status(503).send({
                success: false,
                data: {
                    service: 'material',
                    status: 'unhealthy',
                    timestamp: new Date().toISOString(),
                    error: error.message
                },
                message: 'Serviço de materiais indisponível'
            });
        }
    }
}
exports.MaterialController = MaterialController;
exports.default = new MaterialController();
//# sourceMappingURL=material.js.map