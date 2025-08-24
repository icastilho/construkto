"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
class ProjectService {
    constructor() {
        this.projectLogger = logger_1.logger.child({ module: 'project' });
        this.pool = database_1.pool;
    }
    // Create new project
    async createProject(userId, projectData) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Validate date logic
            if (projectData.expectedEndDate && projectData.startDate >= projectData.expectedEndDate) {
                throw new Error('Data de término deve ser posterior à data de início');
            }
            // Create project
            const projectResult = await client.query(`
        INSERT INTO projects (
          user_id, name, type, total_budget, start_date, expected_end_date, 
          address, area_m2, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id, user_id, name, type, total_budget, start_date, expected_end_date,
                  current_phase_id, progress_percentage, status, address, area_m2,
                  created_at, updated_at
      `, [
                userId,
                projectData.name,
                projectData.type,
                projectData.totalBudget,
                projectData.startDate,
                projectData.expectedEndDate || null,
                projectData.address || null,
                projectData.areaM2 || null,
                'planning'
            ]);
            const project = this.mapProjectFromDb(projectResult.rows[0]);
            // The database trigger will automatically create default phases
            // So we just need to commit the transaction
            await client.query('COMMIT');
            this.projectLogger.info('Project created successfully', {
                projectId: project.id,
                userId,
                projectName: project.name,
                operation: 'CREATE_PROJECT'
            });
            return project;
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.projectLogger.error('Project creation failed', {
                userId,
                error: error.message,
                operation: 'CREATE_PROJECT'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Get project by ID
    async getProjectById(projectId, userId) {
        try {
            const result = await this.pool.query(`
        SELECT id, user_id, name, type, total_budget, start_date, expected_end_date,
               current_phase_id, progress_percentage, status, address, area_m2,
               created_at, updated_at
        FROM projects 
        WHERE id = $1 AND user_id = $2
      `, [projectId, userId]);
            if (result.rows.length === 0) {
                return null;
            }
            return this.mapProjectFromDb(result.rows[0]);
        }
        catch (error) {
            this.projectLogger.error('Error fetching project by ID', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_PROJECT'
            });
            throw error;
        }
    }
    // Get project with detailed information
    async getProjectWithDetails(projectId, userId) {
        try {
            // Get project data
            const project = await this.getProjectById(projectId, userId);
            if (!project) {
                return null;
            }
            // Get phases
            const phases = await this.getProjectPhases(projectId);
            // Get statistics
            const statistics = await this.calculateProjectStatistics(projectId);
            // Get current phase
            let currentPhase;
            if (project.currentPhaseId) {
                currentPhase = phases.find(phase => phase.id === project.currentPhaseId);
            }
            return {
                ...project,
                phases,
                statistics,
                currentPhase
            };
        }
        catch (error) {
            this.projectLogger.error('Error fetching project with details', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_PROJECT_DETAILS'
            });
            throw error;
        }
    }
    // Get user projects with filtering and pagination
    async getUserProjects(userId, queryParams) {
        try {
            const { status, type, page, limit, sortBy, sortOrder } = queryParams;
            const offset = (page - 1) * limit;
            // Build WHERE clause
            const conditions = ['user_id = $1'];
            const values = [userId];
            let paramCount = 2;
            if (status) {
                conditions.push(`status = $${paramCount}`);
                values.push(status);
                paramCount++;
            }
            if (type) {
                conditions.push(`type = $${paramCount}`);
                values.push(type);
                paramCount++;
            }
            const whereClause = conditions.join(' AND ');
            // Build ORDER BY clause
            const orderByMap = {
                name: 'name',
                startDate: 'start_date',
                createdAt: 'created_at',
                progressPercentage: 'progress_percentage'
            };
            const orderBy = `${orderByMap[sortBy]} ${sortOrder.toUpperCase()}`;
            // Get total count
            const countResult = await this.pool.query(`
        SELECT COUNT(*) as total FROM projects WHERE ${whereClause}
      `, values.slice(0, paramCount - 1));
            const total = parseInt(countResult.rows[0].total);
            // Get projects
            const projectsResult = await this.pool.query(`
        SELECT id, user_id, name, type, total_budget, start_date, expected_end_date,
               current_phase_id, progress_percentage, status, address, area_m2,
               created_at, updated_at
        FROM projects 
        WHERE ${whereClause}
        ORDER BY ${orderBy}
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `, [...values.slice(0, paramCount - 1), limit, offset]);
            const projects = projectsResult.rows.map(row => this.mapProjectFromDb(row));
            const pagination = {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            };
            return { projects, pagination };
        }
        catch (error) {
            this.projectLogger.error('Error fetching user projects', {
                userId,
                error: error.message,
                operation: 'GET_USER_PROJECTS'
            });
            throw error;
        }
    }
    // Update project
    async updateProject(projectId, userId, updateData) {
        try {
            const fields = [];
            const values = [];
            let paramCount = 1;
            // Build dynamic update query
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
            values.push(projectId, userId);
            const query = `
        UPDATE projects 
        SET ${fields.join(', ')}
        WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
        RETURNING id, user_id, name, type, total_budget, start_date, expected_end_date,
                  current_phase_id, progress_percentage, status, address, area_m2,
                  created_at, updated_at
      `;
            const result = await this.pool.query(query, values);
            if (result.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const updatedProject = this.mapProjectFromDb(result.rows[0]);
            this.projectLogger.info('Project updated successfully', {
                projectId,
                userId,
                updatedFields: Object.keys(updateData),
                operation: 'UPDATE_PROJECT'
            });
            return updatedProject;
        }
        catch (error) {
            this.projectLogger.error('Project update failed', {
                projectId,
                userId,
                error: error.message,
                operation: 'UPDATE_PROJECT'
            });
            throw error;
        }
    }
    // Delete project
    async deleteProject(projectId, userId) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Check if project exists and belongs to user
            const projectResult = await client.query('SELECT id, name FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (projectResult.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const projectName = projectResult.rows[0].name;
            // Delete project (cascade will handle related data)
            await client.query('DELETE FROM projects WHERE id = $1', [projectId]);
            await client.query('COMMIT');
            this.projectLogger.info('Project deleted successfully', {
                projectId,
                projectName,
                userId,
                operation: 'DELETE_PROJECT'
            });
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.projectLogger.error('Project deletion failed', {
                projectId,
                userId,
                error: error.message,
                operation: 'DELETE_PROJECT'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Get project phases
    async getProjectPhases(projectId) {
        try {
            const result = await this.pool.query(`
        SELECT id, project_id, name, description, phase_order, status, 
               start_date, completion_date, expected_duration_days, 
               progress_percentage, created_at, updated_at
        FROM phases 
        WHERE project_id = $1 
        ORDER BY phase_order
      `, [projectId]);
            return result.rows.map(row => this.mapPhaseFromDb(row));
        }
        catch (error) {
            this.projectLogger.error('Error fetching project phases', {
                projectId,
                error: error.message,
                operation: 'GET_PROJECT_PHASES'
            });
            throw error;
        }
    }
    // Update phase status
    async updatePhaseStatus(phaseId, projectId, userId, status) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Verify project ownership
            const projectCheck = await client.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (projectCheck.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            // Update phase status
            const phaseResult = await client.query(`
        UPDATE phases 
        SET status = $1, 
            start_date = CASE 
              WHEN $1 = 'in_progress' AND start_date IS NULL THEN NOW()::DATE 
              ELSE start_date 
            END,
            completion_date = CASE 
              WHEN $1 = 'completed' THEN NOW()::DATE 
              ELSE NULL 
            END,
            progress_percentage = CASE 
              WHEN $1 = 'completed' THEN 100 
              WHEN $1 = 'in_progress' THEN GREATEST(progress_percentage, 1)
              ELSE 0 
            END,
            updated_at = NOW()
        WHERE id = $2 AND project_id = $3
        RETURNING id, project_id, name, description, phase_order, status, 
                  start_date, completion_date, expected_duration_days, 
                  progress_percentage, created_at, updated_at
      `, [status, phaseId, projectId]);
            if (phaseResult.rows.length === 0) {
                throw new Error('Fase não encontrada');
            }
            const updatedPhase = this.mapPhaseFromDb(phaseResult.rows[0]);
            // Update project current phase if this phase is now in progress
            if (status === 'in_progress') {
                await client.query('UPDATE projects SET current_phase_id = $1 WHERE id = $2', [phaseId, projectId]);
            }
            // The database trigger will automatically update project progress
            await client.query('COMMIT');
            this.projectLogger.info('Phase status updated successfully', {
                phaseId,
                projectId,
                userId,
                newStatus: status,
                operation: 'UPDATE_PHASE_STATUS'
            });
            return updatedPhase;
        }
        catch (error) {
            await client.query('ROLLBACK');
            this.projectLogger.error('Phase status update failed', {
                phaseId,
                projectId,
                userId,
                error: error.message,
                operation: 'UPDATE_PHASE_STATUS'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Calculate project statistics
    async calculateProjectStatistics(projectId) {
        try {
            const [expensesResult, materialsResult, photosResult, projectResult] = await Promise.all([
                // Total expenses
                this.pool.query('SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE project_id = $1', [projectId]),
                // Materials count
                this.pool.query('SELECT COUNT(*) as total FROM materials WHERE project_id = $1', [projectId]),
                // Photos count
                this.pool.query('SELECT COUNT(*) as total FROM progress_photos WHERE project_id = $1', [projectId]),
                // Project data for calculations
                this.pool.query(`
          SELECT total_budget, start_date, expected_end_date 
          FROM projects WHERE id = $1
        `, [projectId])
            ]);
            const totalExpenses = parseFloat(expensesResult.rows[0].total || '0');
            const totalMaterials = parseInt(materialsResult.rows[0].total || '0');
            const totalPhotos = parseInt(photosResult.rows[0].total || '0');
            const project = projectResult.rows[0];
            const remainingBudget = project.total_budget - totalExpenses;
            const budgetUsedPercentage = (totalExpenses / project.total_budget) * 100;
            // Calculate timeline information
            const now = new Date();
            const startDate = new Date(project.start_date);
            const daysElapsed = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            let estimatedDaysRemaining;
            let isOnSchedule = true;
            if (project.expected_end_date) {
                const expectedEndDate = new Date(project.expected_end_date);
                estimatedDaysRemaining = Math.floor((expectedEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                isOnSchedule = estimatedDaysRemaining >= 0;
            }
            return {
                totalExpenses,
                remainingBudget,
                budgetUsedPercentage: Math.round(budgetUsedPercentage * 100) / 100,
                totalMaterials,
                totalPhotos,
                daysElapsed,
                estimatedDaysRemaining,
                isOnSchedule
            };
        }
        catch (error) {
            this.projectLogger.error('Error calculating project statistics', {
                projectId,
                error: error.message,
                operation: 'CALCULATE_STATISTICS'
            });
            throw error;
        }
    }
    // Get user project statistics
    async getUserProjectStatistics(userId) {
        try {
            const [projectsResult, budgetResult, typeResult, statusResult] = await Promise.all([
                // Projects count and progress
                this.pool.query(`
          SELECT 
            COUNT(*) as total_projects,
            COUNT(*) FILTER (WHERE status = 'active') as active_projects,
            COUNT(*) FILTER (WHERE status = 'completed') as completed_projects,
            AVG(progress_percentage) as avg_progress
          FROM projects WHERE user_id = $1
        `, [userId]),
                // Budget information
                this.pool.query(`
          SELECT 
            COALESCE(SUM(total_budget), 0) as total_budget,
            COALESCE(SUM(
              (SELECT SUM(amount) FROM expenses WHERE project_id = projects.id)
            ), 0) as total_expenses
          FROM projects WHERE user_id = $1
        `, [userId]),
                // Projects by type
                this.pool.query(`
          SELECT 
            type,
            COUNT(*) as count
          FROM projects 
          WHERE user_id = $1 
          GROUP BY type
        `, [userId]),
                // Projects by status
                this.pool.query(`
          SELECT 
            status,
            COUNT(*) as count
          FROM projects 
          WHERE user_id = $1 
          GROUP BY status
        `, [userId])
            ]);
            const projectStats = projectsResult.rows[0];
            const budgetStats = budgetResult.rows[0];
            // Initialize type counts
            const projectsByType = { house: 0, apartment: 0, commercial: 0 };
            typeResult.rows.forEach(row => {
                projectsByType[row.type] = parseInt(row.count);
            });
            // Initialize status counts
            const projectsByStatus = { planning: 0, active: 0, paused: 0, completed: 0, cancelled: 0 };
            statusResult.rows.forEach(row => {
                projectsByStatus[row.status] = parseInt(row.count);
            });
            return {
                totalProjects: parseInt(projectStats.total_projects || '0'),
                activeProjects: parseInt(projectStats.active_projects || '0'),
                completedProjects: parseInt(projectStats.completed_projects || '0'),
                totalBudget: parseFloat(budgetStats.total_budget || '0'),
                totalExpenses: parseFloat(budgetStats.total_expenses || '0'),
                averageProgressPercentage: Math.round((parseFloat(projectStats.avg_progress || '0')) * 100) / 100,
                projectsByType,
                projectsByStatus
            };
        }
        catch (error) {
            this.projectLogger.error('Error fetching user project statistics', {
                userId,
                error: error.message,
                operation: 'GET_USER_STATISTICS'
            });
            throw error;
        }
    }
    // Helper methods
    mapProjectFromDb(row) {
        return {
            id: row.id,
            userId: row.user_id,
            name: row.name,
            type: row.type,
            totalBudget: parseFloat(row.total_budget),
            startDate: new Date(row.start_date),
            expectedEndDate: row.expected_end_date ? new Date(row.expected_end_date) : undefined,
            currentPhaseId: row.current_phase_id,
            progressPercentage: parseInt(row.progress_percentage || '0'),
            status: row.status,
            address: row.address,
            areaM2: row.area_m2 ? parseFloat(row.area_m2) : undefined,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
        };
    }
    mapPhaseFromDb(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            name: row.name,
            description: row.description,
            phaseOrder: parseInt(row.phase_order),
            status: row.status,
            startDate: row.start_date ? new Date(row.start_date) : undefined,
            completionDate: row.completion_date ? new Date(row.completion_date) : undefined,
            expectedDurationDays: row.expected_duration_days ? parseInt(row.expected_duration_days) : undefined,
            progressPercentage: parseInt(row.progress_percentage || '0'),
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
        };
    }
    mapFieldToDb(field) {
        const fieldMap = {
            totalBudget: 'total_budget',
            startDate: 'start_date',
            expectedEndDate: 'expected_end_date',
            areaM2: 'area_m2',
            currentPhaseId: 'current_phase_id',
            progressPercentage: 'progress_percentage'
        };
        return fieldMap[field] || field;
    }
}
exports.ProjectService = ProjectService;
exports.default = new ProjectService();
//# sourceMappingURL=project.js.map