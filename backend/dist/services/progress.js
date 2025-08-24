"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.progressService = exports.ProgressService = void 0;
const database_1 = require("../config/database");
const storage_1 = require("./storage");
const logger_1 = require("../utils/logger");
class ProgressService {
    constructor() {
        this.progressLogger = logger_1.logger.child({ module: 'progress-service' });
    }
    // Create progress photo with storage integration
    async createProgressPhoto(userId, request) {
        try {
            return await database_1.database.transaction(async (client) => {
                // Verify project and phase ownership
                const verification = await client.query(`
          SELECT p.id as project_id, ph.id as phase_id
          FROM projects p
          JOIN phases ph ON p.id = ph.project_id
          WHERE p.id = $1 AND ph.id = $2 AND p.user_id = $3
        `, [request.projectId, request.phaseId, userId]);
                if (verification.rows.length === 0) {
                    throw new Error('Projeto ou fase não encontrada');
                }
                // Upload photo to storage
                const base64Data = request.file.split(',')[1];
                const fileBuffer = Buffer.from(base64Data, 'base64');
                const uploadRequest = {
                    projectId: request.projectId,
                    phaseId: request.phaseId,
                    fileName: request.fileName,
                    fileType: 'progress_photo',
                    description: request.description || `Foto de progresso - ${new Date().toLocaleDateString('pt-BR')}`,
                    tags: ['progress', 'photo', ...(request.tags || [])]
                };
                const uploadResult = await storage_1.storageService.uploadFile(userId, fileBuffer, uploadRequest, request.fileName);
                // Create progress photo record
                const photoQuery = `
          INSERT INTO progress_photos (
            id, project_id, phase_id, file_id, file_name, file_url,
            description, taken_at, location, metadata, tags, user_id,
            created_at, updated_at
          ) VALUES (
            gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW(), $7, $8, $9, $10, NOW(), NOW()
          ) RETURNING *
        `;
                const photoResult = await client.query(photoQuery, [
                    request.projectId,
                    request.phaseId,
                    uploadResult.fileId,
                    uploadResult.fileName,
                    uploadResult.fileUrl,
                    request.description || null,
                    request.location ? JSON.stringify(request.location) : null,
                    request.metadata ? JSON.stringify(request.metadata) : null,
                    request.tags || null,
                    userId
                ]);
                const photo = photoResult.rows[0];
                this.progressLogger.info('Progress photo created successfully', {
                    photoId: photo.id,
                    projectId: request.projectId,
                    phaseId: request.phaseId,
                    fileId: uploadResult.fileId,
                    userId,
                    operation: 'CREATE_PROGRESS_PHOTO'
                });
                return this.mapDatabaseRowToProgressPhoto(photo);
            });
        }
        catch (error) {
            this.progressLogger.error('Failed to create progress photo', {
                projectId: request.projectId,
                phaseId: request.phaseId,
                userId,
                error: error.message,
                operation: 'CREATE_PROGRESS_PHOTO'
            });
            throw error;
        }
    }
    // Create progress update with optional photos
    async createProgressUpdate(userId, request) {
        try {
            return await database_1.database.transaction(async (client) => {
                // Verify project and phase ownership
                const verification = await client.query(`
          SELECT p.id as project_id, ph.id as phase_id, ph.progress_percentage
          FROM projects p
          JOIN phases ph ON p.id = ph.project_id
          WHERE p.id = $1 AND ph.id = $2 AND p.user_id = $3
        `, [request.projectId, request.phaseId, userId]);
                if (verification.rows.length === 0) {
                    throw new Error('Projeto ou fase não encontrada');
                }
                const currentPhase = verification.rows[0];
                const previousPercentage = currentPhase.progress_percentage || 0;
                // Validate percentage
                if (request.newPercentage < 0 || request.newPercentage > 100) {
                    throw new Error('Percentual deve estar entre 0 e 100');
                }
                if (request.newPercentage < previousPercentage) {
                    throw new Error('Novo percentual não pode ser menor que o atual');
                }
                // Upload photos if provided
                const photoIds = [];
                if (request.photoFiles && request.photoFiles.length > 0) {
                    for (const photoFile of request.photoFiles) {
                        const photoRequest = {
                            projectId: request.projectId,
                            phaseId: request.phaseId,
                            file: photoFile.file,
                            fileName: photoFile.fileName,
                            description: photoFile.description,
                            tags: ['progress-update', 'auto-uploaded']
                        };
                        const photo = await this.createProgressPhoto(userId, photoRequest);
                        photoIds.push(photo.id);
                    }
                }
                // Create progress update
                const updateQuery = `
          INSERT INTO progress_updates (
            id, project_id, phase_id, previous_percentage, new_percentage,
            description, photo_ids, estimated_completion, workers_count,
            hours_worked, material_used, quality_check, weather_conditions,
            user_id, created_at, updated_at
          ) VALUES (
            gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW()
          ) RETURNING *
        `;
                const updateResult = await client.query(updateQuery, [
                    request.projectId,
                    request.phaseId,
                    previousPercentage,
                    request.newPercentage,
                    request.description || null,
                    photoIds.length > 0 ? photoIds : null,
                    request.estimatedCompletion || null,
                    request.workersCount || null,
                    request.hoursWorked || null,
                    request.materialUsed ? JSON.stringify(request.materialUsed) : null,
                    request.qualityCheck ? JSON.stringify(request.qualityCheck) : null,
                    request.weatherConditions ? JSON.stringify(request.weatherConditions) : null,
                    userId
                ]);
                const progressUpdate = updateResult.rows[0];
                // Update phase progress
                await client.query(`
          UPDATE phases 
          SET progress_percentage = $1,
              status = CASE 
                WHEN $1 = 100 THEN 'completed'
                WHEN $1 > 0 THEN 'in_progress'
                ELSE status
              END,
              completion_date = CASE 
                WHEN $1 = 100 AND completion_date IS NULL THEN NOW()
                ELSE completion_date
              END,
              updated_at = NOW()
          WHERE id = $2
        `, [request.newPercentage, request.phaseId]);
                // Update project overall progress
                await this.updateProjectProgress(client, request.projectId);
                this.progressLogger.info('Progress update created successfully', {
                    updateId: progressUpdate.id,
                    projectId: request.projectId,
                    phaseId: request.phaseId,
                    previousPercentage,
                    newPercentage: request.newPercentage,
                    photosCount: photoIds.length,
                    userId,
                    operation: 'CREATE_PROGRESS_UPDATE'
                });
                return this.mapDatabaseRowToProgressUpdate(progressUpdate);
            });
        }
        catch (error) {
            this.progressLogger.error('Failed to create progress update', {
                projectId: request.projectId,
                phaseId: request.phaseId,
                newPercentage: request.newPercentage,
                userId,
                error: error.message,
                operation: 'CREATE_PROGRESS_UPDATE'
            });
            throw error;
        }
    }
    // Get progress photos with filtering
    async getProgressPhotos(userId, params) {
        try {
            const limit = Math.min(params.limit || 20, 100);
            const offset = params.offset || 0;
            // Build query conditions
            const conditions = ['p.user_id = $1'];
            const values = [userId];
            let paramCount = 1;
            if (params.projectId) {
                paramCount++;
                conditions.push(`pp.project_id = $${paramCount}`);
                values.push(params.projectId);
            }
            if (params.phaseId) {
                paramCount++;
                conditions.push(`pp.phase_id = $${paramCount}`);
                values.push(params.phaseId);
            }
            if (params.startDate) {
                paramCount++;
                conditions.push(`pp.taken_at >= $${paramCount}`);
                values.push(params.startDate);
            }
            if (params.endDate) {
                paramCount++;
                conditions.push(`pp.taken_at <= $${paramCount}`);
                values.push(params.endDate);
            }
            if (params.hasLocation) {
                conditions.push('pp.location IS NOT NULL');
            }
            if (params.tags && params.tags.length > 0) {
                paramCount++;
                conditions.push(`pp.tags && $${paramCount}`);
                values.push(params.tags);
            }
            const whereClause = conditions.join(' AND ');
            const sortBy = params.sortBy || 'taken_at';
            const sortOrder = params.sortOrder || 'desc';
            // Count query
            const countQuery = `
        SELECT COUNT(*) as total
        FROM progress_photos pp
        JOIN projects p ON pp.project_id = p.id
        WHERE ${whereClause}
      `;
            // Data query
            const dataQuery = `
        SELECT 
          pp.*,
          p.name as project_name,
          ph.name as phase_name
        FROM progress_photos pp
        JOIN projects p ON pp.project_id = p.id
        JOIN phases ph ON pp.phase_id = ph.id
        WHERE ${whereClause}
        ORDER BY pp.${sortBy} ${sortOrder}
        LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
      `;
            values.push(limit, offset);
            const [countResult, dataResult] = await Promise.all([
                database_1.database.query(countQuery, values.slice(0, -2)),
                database_1.database.query(dataQuery, values)
            ]);
            const total = parseInt(countResult.rows[0].total);
            const photos = dataResult.rows.map(row => this.mapDatabaseRowToProgressPhoto(row));
            return {
                photos,
                pagination: {
                    total,
                    limit,
                    offset,
                    hasMore: offset + limit < total
                }
            };
        }
        catch (error) {
            this.progressLogger.error('Failed to get progress photos', {
                userId,
                params,
                error: error.message,
                operation: 'GET_PROGRESS_PHOTOS'
            });
            throw error;
        }
    }
    // Get progress timeline for project
    async getProgressTimeline(projectId, userId) {
        try {
            // Verify project ownership
            const project = await database_1.database.query('SELECT id, name, start_date, expected_end_date FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (project.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const projectData = project.rows[0];
            // Get phases with progress
            const phasesResult = await database_1.database.query(`
        SELECT 
          ph.id, ph.name, ph.phase_order, ph.progress_percentage,
          ph.status, ph.start_date, ph.completion_date, ph.expected_duration_days,
          COUNT(pu.id) as update_count
        FROM phases ph
        LEFT JOIN progress_updates pu ON ph.id = pu.phase_id
        WHERE ph.project_id = $1
        GROUP BY ph.id, ph.name, ph.phase_order, ph.progress_percentage, 
                 ph.status, ph.start_date, ph.completion_date, ph.expected_duration_days
        ORDER BY ph.phase_order
      `, [projectId]);
            // Get recent updates for each phase
            const phases = [];
            let totalProgress = 0;
            let completedPhases = 0;
            for (const phase of phasesResult.rows) {
                const updatesResult = await database_1.database.query(`
          SELECT id, new_percentage, description, created_at,
                 (SELECT COUNT(*) FROM unnest(photo_ids) AS photo_id) as photo_count
          FROM progress_updates
          WHERE phase_id = $1
          ORDER BY created_at DESC
          LIMIT 5
        `, [phase.id]);
                const updates = updatesResult.rows.map(row => ({
                    updateId: row.id,
                    percentage: row.new_percentage,
                    description: row.description,
                    photoCount: row.photo_count || 0,
                    updatedAt: row.created_at
                }));
                phases.push({
                    phaseId: phase.id,
                    phaseName: phase.name,
                    phaseOrder: phase.phase_order,
                    progress: phase.progress_percentage || 0,
                    status: phase.status,
                    startDate: phase.start_date,
                    completionDate: phase.completion_date,
                    estimatedDuration: phase.expected_duration_days || 0,
                    actualDuration: phase.completion_date ?
                        Math.ceil((new Date(phase.completion_date).getTime() - new Date(phase.start_date || projectData.start_date).getTime()) / (1000 * 60 * 60 * 24)) :
                        undefined,
                    updates
                });
                totalProgress += phase.progress_percentage || 0;
                if (phase.progress_percentage === 100) {
                    completedPhases++;
                }
            }
            // Calculate overall progress
            const overallProgress = phasesResult.rows.length > 0 ?
                Math.round(totalProgress / phasesResult.rows.length) : 0;
            // Create milestones
            const milestones = phases.map(phase => ({
                phaseId: phase.phaseId,
                phaseName: phase.phaseName,
                completedAt: phase.completionDate,
                isCompleted: phase.progress === 100,
                daysToComplete: phase.actualDuration
            }));
            // Calculate projected completion
            const startDate = new Date(projectData.start_date);
            const now = new Date();
            const daysElapsed = Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            const progressRate = overallProgress > 0 ? daysElapsed / overallProgress : 0;
            const estimatedTotalDays = progressRate > 0 ? Math.ceil(progressRate * 100) : 0;
            const projectedCompletion = new Date(startDate.getTime() + (estimatedTotalDays * 24 * 60 * 60 * 1000));
            const expectedEndDate = projectData.expected_end_date ? new Date(projectData.expected_end_date) : null;
            const isOnSchedule = !expectedEndDate || projectedCompletion <= expectedEndDate;
            const delayDays = expectedEndDate ?
                Math.max(0, Math.ceil((projectedCompletion.getTime() - expectedEndDate.getTime()) / (1000 * 60 * 60 * 24))) :
                undefined;
            const timeline = {
                projectId,
                totalProgress: overallProgress,
                phases,
                milestones,
                projectedCompletion,
                daysRemaining: Math.max(0, Math.ceil((projectedCompletion.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))),
                isOnSchedule,
                delayDays
            };
            this.progressLogger.info('Progress timeline generated', {
                projectId,
                userId,
                overallProgress,
                completedPhases,
                totalPhases: phasesResult.rows.length,
                isOnSchedule,
                operation: 'GET_PROGRESS_TIMELINE'
            });
            return timeline;
        }
        catch (error) {
            this.progressLogger.error('Failed to get progress timeline', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_PROGRESS_TIMELINE'
            });
            throw error;
        }
    }
    // Get comprehensive progress analytics
    async getProgressAnalytics(projectId, userId) {
        try {
            // Get basic project data
            const project = await database_1.database.query('SELECT id, name, start_date, expected_end_date FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (project.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const projectData = project.rows[0];
            // Get phase statistics
            const phaseStats = await database_1.database.query(`
        SELECT 
          COUNT(*) as total_phases,
          COUNT(CASE WHEN progress_percentage = 100 THEN 1 END) as completed_phases,
          AVG(progress_percentage) as average_completion,
          SUM(progress_percentage) as total_progress
        FROM phases
        WHERE project_id = $1
      `, [projectId]);
            const stats = phaseStats.rows[0];
            // Get photo statistics
            const photoStats = await database_1.database.query(`
        SELECT 
          COUNT(*) as total_photos,
          COUNT(CASE WHEN taken_at > NOW() - INTERVAL '7 days' THEN 1 END) as photos_last_week
        FROM progress_photos
        WHERE project_id = $1
      `, [projectId]);
            // Get photos per phase
            const photosPerPhaseResult = await database_1.database.query(`
        SELECT ph.id, ph.name, COUNT(pp.id) as photo_count
        FROM phases ph
        LEFT JOIN progress_photos pp ON ph.id = pp.phase_id
        WHERE ph.project_id = $1
        GROUP BY ph.id, ph.name
      `, [projectId]);
            const photosPerPhase = {};
            photosPerPhaseResult.rows.forEach(row => {
                photosPerPhase[row.id] = parseInt(row.photo_count);
            });
            // Get quality metrics
            const qualityStats = await database_1.database.query(`
        SELECT 
          AVG((quality_check->>'score')::numeric) as avg_quality,
          COUNT(CASE WHEN (quality_check->>'passed')::boolean = false THEN 1 END) as issues_reported
        FROM progress_updates
        WHERE project_id = $1 AND quality_check IS NOT NULL
      `, [projectId]);
            // Calculate progress velocity
            const recentUpdates = await database_1.database.query(`
        SELECT created_at, new_percentage, previous_percentage
        FROM progress_updates
        WHERE project_id = $1 AND created_at > NOW() - INTERVAL '7 days'
        ORDER BY created_at DESC
      `, [projectId]);
            let recentVelocity = 0;
            if (recentUpdates.rows.length > 0) {
                const totalProgressInWeek = recentUpdates.rows.reduce((sum, update) => {
                    return sum + (update.new_percentage - update.previous_percentage);
                }, 0);
                recentVelocity = totalProgressInWeek / 7; // per day
            }
            // Calculate overall velocity
            const startDate = new Date(projectData.start_date);
            const now = new Date();
            const daysElapsed = Math.max(1, Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
            const overallProgress = stats.total_progress / Math.max(1, stats.total_phases);
            const progressVelocity = overallProgress / daysElapsed;
            // Determine velocity trend
            let velocityTrend = 'stable';
            if (recentVelocity > progressVelocity * 1.2) {
                velocityTrend = 'increasing';
            }
            else if (recentVelocity < progressVelocity * 0.8) {
                velocityTrend = 'decreasing';
            }
            // Get delayed phases
            const delayedPhases = await database_1.database.query(`
        SELECT 
          ph.id, ph.name,
          CASE 
            WHEN ph.expected_duration_days > 0 AND ph.start_date IS NOT NULL
            THEN GREATEST(0, EXTRACT(days FROM NOW() - ph.start_date) - ph.expected_duration_days)
            ELSE 0
          END as delay_days
        FROM phases ph
        WHERE ph.project_id = $1 
          AND ph.progress_percentage < 100
          AND ph.start_date IS NOT NULL
          AND ph.expected_duration_days > 0
          AND EXTRACT(days FROM NOW() - ph.start_date) > ph.expected_duration_days
      `, [projectId]);
            const criticalDelays = delayedPhases.rows.map(phase => ({
                phaseId: phase.id,
                phaseName: phase.name,
                delayDays: parseInt(phase.delay_days),
                impact: parseInt(phase.delay_days) > 7 ? 'high' :
                    parseInt(phase.delay_days) > 3 ? 'medium' : 'low'
            }));
            // Calculate projections
            const estimatedTotalDays = progressVelocity > 0 ? Math.ceil(100 / progressVelocity) : 365;
            const estimatedCompletion = new Date(startDate.getTime() + (estimatedTotalDays * 24 * 60 * 60 * 1000));
            // Calculate confidence based on consistency of progress
            const confidenceLevel = Math.min(100, Math.max(20, 100 - (criticalDelays.length * 20) - (Math.abs(recentVelocity - progressVelocity) * 10)));
            const analytics = {
                projectId,
                overallProgress: Math.round(overallProgress),
                completedPhases: parseInt(stats.completed_phases),
                totalPhases: parseInt(stats.total_phases),
                averagePhaseCompletion: parseFloat(stats.average_completion) || 0,
                projectDuration: daysElapsed,
                estimatedTotalDuration: estimatedTotalDays,
                actualVsEstimated: projectData.expected_end_date ?
                    ((estimatedTotalDays - Math.ceil((new Date(projectData.expected_end_date).getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))) / estimatedTotalDays) * 100 : 0,
                progressVelocity,
                recentVelocity,
                velocityTrend,
                totalPhotos: parseInt(photoStats.rows[0].total_photos),
                photosLastWeek: parseInt(photoStats.rows[0].photos_last_week),
                photosPerPhase,
                averagePhotosPerUpdate: parseInt(photoStats.rows[0].total_photos) > 0 ?
                    parseInt(photoStats.rows[0].total_photos) / Math.max(1, recentUpdates.rows.length) : 0,
                averageQualityScore: parseFloat(qualityStats.rows[0]?.avg_quality) || 0,
                qualityTrend: 'stable', // Would need historical data to determine trend
                issuesReported: parseInt(qualityStats.rows[0]?.issues_reported) || 0,
                onSchedulePhases: Math.max(0, parseInt(stats.total_phases) - delayedPhases.rows.length),
                delayedPhases: delayedPhases.rows.length,
                averageDelay: delayedPhases.rows.length > 0 ?
                    delayedPhases.rows.reduce((sum, phase) => sum + parseInt(phase.delay_days), 0) / delayedPhases.rows.length : 0,
                criticalDelays,
                estimatedCompletion,
                confidenceLevel,
                riskFactors: this.assessRiskFactors(analytics, criticalDelays)
            };
            this.progressLogger.info('Progress analytics generated', {
                projectId,
                userId,
                overallProgress: analytics.overallProgress,
                totalPhotos: analytics.totalPhotos,
                delayedPhases: analytics.delayedPhases,
                confidenceLevel: analytics.confidenceLevel,
                operation: 'GET_PROGRESS_ANALYTICS'
            });
            return analytics;
        }
        catch (error) {
            this.progressLogger.error('Failed to get progress analytics', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_PROGRESS_ANALYTICS'
            });
            throw error;
        }
    }
    // Private helper methods
    async updateProjectProgress(client, projectId) {
        await client.query(`
      UPDATE projects 
      SET progress_percentage = (
        SELECT ROUND(AVG(progress_percentage))
        FROM phases 
        WHERE project_id = $1
      ),
      current_phase_id = (
        SELECT id 
        FROM phases 
        WHERE project_id = $1 
          AND status = 'in_progress' 
        ORDER BY phase_order 
        LIMIT 1
      ),
      updated_at = NOW()
      WHERE id = $1
    `, [projectId]);
    }
    assessRiskFactors(analytics, criticalDelays) {
        const riskFactors = [];
        // Schedule risk
        if (criticalDelays.length > 0) {
            riskFactors.push({
                type: 'workers',
                level: criticalDelays.length > 2 ? 'high' : 'medium',
                description: `${criticalDelays.length} fase(s) com atraso crítico`
            });
        }
        // Quality risk
        if (analytics.averageQualityScore < 70) {
            riskFactors.push({
                type: 'quality',
                level: analytics.averageQualityScore < 50 ? 'high' : 'medium',
                description: `Qualidade média baixa: ${analytics.averageQualityScore.toFixed(1)}`
            });
        }
        // Progress velocity risk
        if (analytics.velocityTrend === 'decreasing') {
            riskFactors.push({
                type: 'workers',
                level: 'medium',
                description: 'Velocidade de progresso em declínio'
            });
        }
        return riskFactors;
    }
    mapDatabaseRowToProgressPhoto(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            phaseId: row.phase_id,
            fileId: row.file_id,
            fileName: row.file_name,
            fileUrl: row.file_url,
            thumbnailUrl: row.thumbnail_url,
            description: row.description,
            takenAt: row.taken_at,
            location: row.location ? JSON.parse(row.location) : undefined,
            metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
            tags: row.tags || [],
            userId: row.user_id,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
    mapDatabaseRowToProgressUpdate(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            phaseId: row.phase_id,
            previousPercentage: row.previous_percentage,
            newPercentage: row.new_percentage,
            description: row.description,
            photoIds: row.photo_ids || [],
            estimatedCompletion: row.estimated_completion,
            workersCount: row.workers_count,
            hoursWorked: row.hours_worked,
            materialUsed: row.material_used ? JSON.parse(row.material_used) : undefined,
            qualityCheck: row.quality_check ? JSON.parse(row.quality_check) : undefined,
            weatherConditions: row.weather_conditions ? JSON.parse(row.weather_conditions) : undefined,
            userId: row.user_id,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
}
exports.ProgressService = ProgressService;
exports.progressService = new ProgressService();
//# sourceMappingURL=progress.js.map