"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectRoutes = void 0;
const project_1 = require("../controllers/project");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const project_2 = require("../types/project");
const projectRoutes = (fastify, options, done) => {
    // Apply authentication to all routes
    fastify.addHook('onRequest', auth_1.authenticate);
    // Create project
    fastify.post('/', {
        preValidation: (0, validation_1.validateSchema)('body', project_2.CreateProjectSchema),
        handler: project_1.projectController.createProject
    });
    // Get all projects for authenticated user
    fastify.get('/', {
        handler: project_1.projectController.getProjects
    });
    // Get project by ID
    fastify.get('/:id', {
        handler: project_1.projectController.getProjectById
    });
    // Update project
    fastify.put('/:id', {
        preValidation: (0, validation_1.validateSchema)('body', project_2.UpdateProjectSchema),
        handler: project_1.projectController.updateProject
    });
    // Delete project
    fastify.delete('/:id', {
        handler: project_1.projectController.deleteProject
    });
    // Get project statistics
    fastify.get('/:id/stats', {
        handler: project_1.projectController.getProjectStats
    });
    done();
};
exports.projectRoutes = projectRoutes;
//# sourceMappingURL=project.js.map