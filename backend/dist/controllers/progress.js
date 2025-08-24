"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressController = void 0;
const progress_1 = require("../services/progress");
const logger_1 = require("../utils/logger");
class ProgressController {
    constructor() {
        this.progressLogger = logger_1.logger.child({ module: 'progress-controller' });
    }
    // Create progress photo
    async createProgressPhoto(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const photoData = request.body;
            // Validate required fields
            if (!photoData.file || !photoData.fileName) {
                return reply.status(400).send({
                    success: false,
                    message: 'Imagem e nome do arquivo são obrigatórios'
                });
            }
            this.progressLogger.info('Creating progress photo', {
                projectId: photoData.projectId,
                phaseId: photoData.phaseId,
                fileName: photoData.fileName,
                userId: request.user.id,
                hasLocation: !!photoData.location,
                tagsCount: photoData.tags?.length || 0,
                operation: 'CREATE_PROGRESS_PHOTO'
            });
            const photo = await progress_1.progressService.createProgressPhoto(request.user.id, photoData);
            this.progressLogger.info('Progress photo created successfully', {
                photoId: photo.id,
                projectId: photoData.projectId,
                phaseId: photoData.phaseId,
                userId: request.user.id,
                operation: 'CREATE_PROGRESS_PHOTO'
            });
            reply.status(201).send({
                success: true,
                data: photo,
                message: 'Foto de progresso criada com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Progress photo creation failed', {
                projectId: request.body?.projectId,
                phaseId: request.body?.phaseId,
                userId: request.user?.id,
                error: error.message,
                operation: 'CREATE_PROGRESS_PHOTO'
            });
            throw error;
        }
    }
    // Create progress update
    async createProgressUpdate(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const updateData = request.body;
            // Validate percentage
            if (updateData.newPercentage < 0 || updateData.newPercentage > 100) {
                return reply.status(400).send({
                    success: false,
                    message: 'Percentual deve estar entre 0 e 100'
                });
            }
            this.progressLogger.info('Creating progress update', {
                projectId: updateData.projectId,
                phaseId: updateData.phaseId,
                newPercentage: updateData.newPercentage,
                userId: request.user.id,
                hasPhotos: !!(updateData.photoFiles && updateData.photoFiles.length > 0),
                photosCount: updateData.photoFiles?.length || 0,
                hasQualityCheck: !!updateData.qualityCheck,
                operation: 'CREATE_PROGRESS_UPDATE'
            });
            const progressUpdate = await progress_1.progressService.createProgressUpdate(request.user.id, updateData);
            this.progressLogger.info('Progress update created successfully', {
                updateId: progressUpdate.id,
                projectId: updateData.projectId,
                phaseId: updateData.phaseId,
                newPercentage: progressUpdate.newPercentage,
                userId: request.user.id,
                operation: 'CREATE_PROGRESS_UPDATE'
            });
            reply.status(201).send({
                success: true,
                data: progressUpdate,
                message: 'Atualização de progresso criada com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Progress update creation failed', {
                projectId: request.body?.projectId,
                phaseId: request.body?.phaseId,
                newPercentage: request.body?.newPercentage,
                userId: request.user?.id,
                error: error.message,
                operation: 'CREATE_PROGRESS_UPDATE'
            });
            throw error;
        }
    }
    // Get progress photos with filtering
    async getProgressPhotos(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const queryParams = request.query;
            const result = await progress_1.progressService.getProgressPhotos(request.user.id, queryParams);
            reply.status(200).send({
                success: true,
                data: result.photos,
                pagination: result.pagination,
                message: 'Fotos de progresso obtidas com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Get progress photos failed', {
                userId: request.user?.id,
                queryParams: request.query,
                error: error.message,
                operation: 'GET_PROGRESS_PHOTOS'
            });
            throw error;
        }
    }
    // Get project progress photos (simplified endpoint)
    async getProjectProgressPhotos(request, reply) {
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
            const result = await progress_1.progressService.getProgressPhotos(request.user.id, queryParams);
            reply.status(200).send({
                success: true,
                data: result.photos,
                pagination: result.pagination,
                message: 'Fotos de progresso do projeto obtidas com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Get project progress photos failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_PROJECT_PROGRESS_PHOTOS'
            });
            throw error;
        }
    }
    // Get phase progress photos
    async getPhaseProgressPhotos(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId, phaseId } = request.params;
            const queryParams = {
                ...request.query,
                projectId,
                phaseId
            };
            const result = await progress_1.progressService.getProgressPhotos(request.user.id, queryParams);
            reply.status(200).send({
                success: true,
                data: result.photos,
                pagination: result.pagination,
                message: 'Fotos de progresso da fase obtidas com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Get phase progress photos failed', {
                projectId: request.params.projectId,
                phaseId: request.params.phaseId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_PHASE_PROGRESS_PHOTOS'
            });
            throw error;
        }
    }
    // Get progress timeline
    async getProgressTimeline(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            this.progressLogger.info('Generating progress timeline', {
                projectId,
                userId: request.user.id,
                operation: 'GET_PROGRESS_TIMELINE'
            });
            const timeline = await progress_1.progressService.getProgressTimeline(projectId, request.user.id);
            reply.status(200).send({
                success: true,
                data: timeline,
                message: 'Cronograma de progresso obtido com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Get progress timeline failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_PROGRESS_TIMELINE'
            });
            throw error;
        }
    }
    // Get progress analytics
    async getProgressAnalytics(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            this.progressLogger.info('Generating progress analytics', {
                projectId,
                userId: request.user.id,
                operation: 'GET_PROGRESS_ANALYTICS'
            });
            const analytics = await progress_1.progressService.getProgressAnalytics(projectId, request.user.id);
            this.progressLogger.info('Progress analytics generated successfully', {
                projectId,
                userId: request.user.id,
                overallProgress: analytics.overallProgress,
                totalPhotos: analytics.totalPhotos,
                confidenceLevel: analytics.confidenceLevel,
                operation: 'GET_PROGRESS_ANALYTICS'
            });
            reply.status(200).send({
                success: true,
                data: analytics,
                message: 'Análise de progresso gerada com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Get progress analytics failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_PROGRESS_ANALYTICS'
            });
            throw error;
        }
    }
    // Quick progress update (simplified endpoint for mobile)
    async quickProgressUpdate(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId, phaseId, percentage, notes, photos } = request.body;
            const updateData = {
                projectId,
                phaseId,
                newPercentage: percentage,
                description: notes,
                photoFiles: photos?.map(photo => ({
                    file: photo.file,
                    fileName: photo.fileName,
                    description: `Progresso - ${percentage}%`
                }))
            };
            this.progressLogger.info('Creating quick progress update', {
                projectId,
                phaseId,
                percentage,
                userId: request.user.id,
                photosCount: photos?.length || 0,
                operation: 'QUICK_PROGRESS_UPDATE'
            });
            const progressUpdate = await progress_1.progressService.createProgressUpdate(request.user.id, updateData);
            reply.status(201).send({
                success: true,
                data: {
                    updateId: progressUpdate.id,
                    newPercentage: progressUpdate.newPercentage,
                    photosCount: progressUpdate.photoIds.length
                },
                message: `Progresso atualizado para ${percentage}%`
            });
        }
        catch (error) {
            this.progressLogger.error('Quick progress update failed', {
                projectId: request.body?.projectId,
                phaseId: request.body?.phaseId,
                percentage: request.body?.percentage,
                userId: request.user?.id,
                error: error.message,
                operation: 'QUICK_PROGRESS_UPDATE'
            });
            throw error;
        }
    }
    // Get progress dashboard data
    async getProgressDashboard(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            // Get timeline and analytics data
            const [timeline, analytics] = await Promise.all([
                progress_1.progressService.getProgressTimeline(projectId, request.user.id),
                progress_1.progressService.getProgressAnalytics(projectId, request.user.id)
            ]);
            // Get recent photos
            const recentPhotos = await progress_1.progressService.getProgressPhotos(request.user.id, {
                projectId,
                limit: 6,
                sortBy: 'takenAt',
                sortOrder: 'desc'
            });
            const dashboardData = {
                summary: {
                    overallProgress: timeline.totalProgress,
                    completedPhases: analytics.completedPhases,
                    totalPhases: analytics.totalPhases,
                    isOnSchedule: timeline.isOnSchedule,
                    delayDays: timeline.delayDays,
                    projectedCompletion: timeline.projectedCompletion
                },
                phases: timeline.phases.map(phase => ({
                    id: phase.phaseId,
                    name: phase.phaseName,
                    progress: phase.progress,
                    status: phase.status,
                    recentUpdates: phase.updates.slice(0, 2)
                })),
                analytics: {
                    progressVelocity: analytics.progressVelocity,
                    recentVelocity: analytics.recentVelocity,
                    velocityTrend: analytics.velocityTrend,
                    totalPhotos: analytics.totalPhotos,
                    photosLastWeek: analytics.photosLastWeek,
                    averageQualityScore: analytics.averageQualityScore,
                    confidenceLevel: analytics.confidenceLevel,
                    riskFactors: analytics.riskFactors.slice(0, 3)
                },
                recentPhotos: recentPhotos.photos,
                milestones: timeline.milestones.filter(m => !m.isCompleted).slice(0, 3)
            };
            reply.status(200).send({
                success: true,
                data: dashboardData,
                message: 'Dashboard de progresso obtido com sucesso'
            });
        }
        catch (error) {
            this.progressLogger.error('Get progress dashboard failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_PROGRESS_DASHBOARD'
            });
            throw error;
        }
    }
    // Batch upload progress photos
    async batchUploadPhotos(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId, phaseId, photos, location, metadata } = request.body;
            if (!photos || photos.length === 0) {
                return reply.status(400).send({
                    success: false,
                    message: 'Nenhuma foto fornecida'
                });
            }
            if (photos.length > 10) {
                return reply.status(400).send({
                    success: false,
                    message: 'Máximo 10 fotos por upload'
                });
            }
            this.progressLogger.info('Starting batch photo upload', {
                projectId,
                phaseId,
                photosCount: photos.length,
                userId: request.user.id,
                hasLocation: !!location,
                operation: 'BATCH_UPLOAD_PHOTOS'
            });
            const uploadPromises = photos.map(async (photo, index) => {
                try {
                    const photoRequest = {
                        projectId,
                        phaseId,
                        file: photo.file,
                        fileName: photo.fileName,
                        description: photo.description || `Lote ${index + 1} - ${new Date().toLocaleDateString('pt-BR')}`,
                        location,
                        metadata,
                        tags: [...(photo.tags || []), 'batch-upload']
                    };
                    return await progress_1.progressService.createProgressPhoto(request.user.id, photoRequest);
                }
                catch (error) {
                    this.progressLogger.warn('Individual photo upload failed in batch', {
                        fileName: photo.fileName,
                        error: error.message
                    });
                    return { error: error.message, fileName: photo.fileName };
                }
            });
            const results = await Promise.all(uploadPromises);
            const successful = results.filter(r => !('error' in r));
            const failed = results.filter(r => 'error' in r);
            this.progressLogger.info('Batch photo upload completed', {
                projectId,
                phaseId,
                userId: request.user.id,
                successful: successful.length,
                failed: failed.length,
                operation: 'BATCH_UPLOAD_PHOTOS'
            });
            const statusCode = failed.length > 0 ? 207 : 201; // 207 Multi-Status if some failed
            reply.status(statusCode).send({
                success: failed.length === 0,
                data: {
                    successful,
                    failed,
                    summary: {
                        total: photos.length,
                        successful: successful.length,
                        failed: failed.length
                    }
                },
                message: failed.length === 0
                    ? `${successful.length} fotos enviadas com sucesso`
                    : `${successful.length} fotos enviadas, ${failed.length} falharam`
            });
        }
        catch (error) {
            this.progressLogger.error('Batch photo upload failed', {
                projectId: request.body?.projectId,
                phaseId: request.body?.phaseId,
                userId: request.user?.id,
                error: error.message,
                operation: 'BATCH_UPLOAD_PHOTOS'
            });
            throw error;
        }
    }
    // Health check for progress service
    async healthCheck(request, reply) {
        try {
            reply.status(200).send({
                success: true,
                data: {
                    service: 'progress',
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    features: {
                        photoTracking: true,
                        progressUpdates: true,
                        timeline: true,
                        analytics: true,
                        batchUploads: true
                    }
                },
                message: 'Serviço de progresso funcionando'
            });
        }
        catch (error) {
            reply.status(503).send({
                success: false,
                data: {
                    service: 'progress',
                    status: 'unhealthy',
                    timestamp: new Date().toISOString(),
                    error: error.message
                },
                message: 'Serviço de progresso indisponível'
            });
        }
    }
}
exports.ProgressController = ProgressController;
exports.default = new ProgressController();
//# sourceMappingURL=progress.js.map