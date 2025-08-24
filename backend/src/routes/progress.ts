import { FastifyInstance } from 'fastify';
import progressController from '../controllers/progress';
import { authenticate } from '../middleware/auth';

export async function progressRoutes(fastify: FastifyInstance) {
  // Apply authentication middleware to all routes
  fastify.addHook('preHandler', authenticate);

  // Progress photo endpoints
  fastify.post('/photos', progressController.createProgressPhoto.bind(progressController));
  fastify.get('/photos', progressController.getProgressPhotos.bind(progressController));
  fastify.post('/photos/batch', progressController.batchUploadPhotos.bind(progressController));

  // Progress update endpoints
  fastify.post('/updates', progressController.createProgressUpdate.bind(progressController));
  fastify.post('/updates/quick', progressController.quickProgressUpdate.bind(progressController));

  // Project-specific endpoints
  fastify.get('/projects/:projectId/photos', progressController.getProjectProgressPhotos.bind(progressController));
  fastify.get('/projects/:projectId/timeline', progressController.getProgressTimeline.bind(progressController));
  fastify.get('/projects/:projectId/analytics', progressController.getProgressAnalytics.bind(progressController));
  fastify.get('/projects/:projectId/dashboard', progressController.getProgressDashboard.bind(progressController));

  // Phase-specific endpoints
  fastify.get('/projects/:projectId/phases/:phaseId/photos', progressController.getPhaseProgressPhotos.bind(progressController));

  // Health check
  fastify.get('/health', { preHandler: [] }, progressController.healthCheck.bind(progressController));
}