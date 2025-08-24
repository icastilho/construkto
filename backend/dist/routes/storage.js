"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageRoutes = storageRoutes;
const storage_1 = __importDefault(require("../controllers/storage"));
const auth_1 = require("../middleware/auth");
async function storageRoutes(fastify) {
    // Apply authentication middleware to all routes
    fastify.addHook('preHandler', auth_1.authenticate);
    // File upload endpoints
    fastify.post('/upload', storage_1.default.uploadFile.bind(storage_1.default));
    fastify.post('/upload/multiple', storage_1.default.uploadMultipleFiles.bind(storage_1.default));
    fastify.post('/upload/progress-photo', storage_1.default.uploadProgressPhoto.bind(storage_1.default));
    // File access endpoints
    fastify.get('/files', storage_1.default.getFiles.bind(storage_1.default));
    fastify.get('/files/:id', storage_1.default.getFile.bind(storage_1.default));
    fastify.post('/files/:id/signed-url', storage_1.default.generateSignedUrl.bind(storage_1.default));
    fastify.delete('/files/:id', storage_1.default.deleteFile.bind(storage_1.default));
    // Project-specific file endpoints
    fastify.get('/projects/:projectId/files', storage_1.default.getProjectFiles.bind(storage_1.default));
    // Bulk operations
    fastify.post('/files/bulk', storage_1.default.bulkFileOperation.bind(storage_1.default));
    // Statistics
    fastify.get('/statistics', storage_1.default.getStorageStatistics.bind(storage_1.default));
    // Health check
    fastify.get('/health', { preHandler: [] }, storage_1.default.healthCheck.bind(storage_1.default));
}
//# sourceMappingURL=storage.js.map