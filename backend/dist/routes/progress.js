"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.progressRoutes = progressRoutes;
const progress_1 = __importDefault(require("../controllers/progress"));
const auth_1 = require("../middleware/auth");
async function progressRoutes(fastify) {
    // Apply authentication middleware to all routes
    fastify.addHook('preHandler', auth_1.authenticate);
    // Progress photo endpoints
    fastify.post('/photos', progress_1.default.createProgressPhoto.bind(progress_1.default));
    fastify.get('/photos', progress_1.default.getProgressPhotos.bind(progress_1.default));
    fastify.post('/photos/batch', progress_1.default.batchUploadPhotos.bind(progress_1.default));
    // Progress update endpoints
    fastify.post('/updates', progress_1.default.createProgressUpdate.bind(progress_1.default));
    fastify.post('/updates/quick', progress_1.default.quickProgressUpdate.bind(progress_1.default));
    // Project-specific endpoints
    fastify.get('/projects/:projectId/photos', progress_1.default.getProjectProgressPhotos.bind(progress_1.default));
    fastify.get('/projects/:projectId/timeline', progress_1.default.getProgressTimeline.bind(progress_1.default));
    fastify.get('/projects/:projectId/analytics', progress_1.default.getProgressAnalytics.bind(progress_1.default));
    fastify.get('/projects/:projectId/dashboard', progress_1.default.getProgressDashboard.bind(progress_1.default));
    // Phase-specific endpoints
    fastify.get('/projects/:projectId/phases/:phaseId/photos', progress_1.default.getPhaseProgressPhotos.bind(progress_1.default));
    // Health check
    fastify.get('/health', { preHandler: [] }, progress_1.default.healthCheck.bind(progress_1.default));
}
//# sourceMappingURL=progress.js.map