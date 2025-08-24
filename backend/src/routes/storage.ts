import { FastifyInstance } from 'fastify';
import storageController from '../controllers/storage';
import { authenticate } from '../middleware/auth';

export async function storageRoutes(fastify: FastifyInstance) {
  // Apply authentication middleware to all routes
  fastify.addHook('preHandler', authenticate);

  // File upload endpoints
  fastify.post('/upload', storageController.uploadFile.bind(storageController));
  fastify.post('/upload/multiple', storageController.uploadMultipleFiles.bind(storageController));
  fastify.post('/upload/progress-photo', storageController.uploadProgressPhoto.bind(storageController));

  // File access endpoints
  fastify.get('/files', storageController.getFiles.bind(storageController));
  fastify.get('/files/:id', storageController.getFile.bind(storageController));
  fastify.post('/files/:id/signed-url', storageController.generateSignedUrl.bind(storageController));
  fastify.delete('/files/:id', storageController.deleteFile.bind(storageController));

  // Project-specific file endpoints
  fastify.get('/projects/:projectId/files', storageController.getProjectFiles.bind(storageController));

  // Bulk operations
  fastify.post('/files/bulk', storageController.bulkFileOperation.bind(storageController));

  // Statistics
  fastify.get('/statistics', storageController.getStorageStatistics.bind(storageController));

  // Health check
  fastify.get('/health', { preHandler: [] }, storageController.healthCheck.bind(storageController));
}