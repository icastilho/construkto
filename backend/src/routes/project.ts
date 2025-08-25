import { FastifyInstance, FastifyPluginOptions, FastifyPluginCallback } from 'fastify';
import projectController from '../controllers/project';
import { authenticate } from '../middleware/auth';
// import { validateSchema } from '../middleware/validation'; // TODO: Fix validation
import { CreateProjectSchema, UpdateProjectSchema } from '../types/project';

const projectRoutes: FastifyPluginCallback = (
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
  done: (error?: Error) => void
) => {
  // Apply authentication to all routes
  fastify.addHook('onRequest', authenticate);

  // Create project
  fastify.post<{ Body: CreateProjectSchema }>('/', {
    // preValidation: validateSchema('body', CreateProjectSchema), // TODO: Fix validation
    handler: projectController.createProject
  });

  // Get all projects for authenticated user
  fastify.get('/', {
    handler: projectController.getUserProjects
  });

  // Get project by ID
  fastify.get<{ Params: { id: string } }>('/:id', {
    handler: projectController.getProject
  });

  // Update project
  fastify.put<{ 
    Params: { id: string }, 
    Body: UpdateProjectSchema 
  }>('/:id', {
    // preValidation: validateSchema('body', UpdateProjectSchema), // TODO: Fix validation
    handler: projectController.updateProject
  });

  // Delete project
  fastify.delete<{ Params: { id: string } }>('/:id', {
    handler: projectController.deleteProject
  });

  // Get project statistics
  fastify.get<{ Params: { id: string } }>('/:id/stats', {
    handler: projectController.getUserStatistics
  });

  done();
};

export default projectRoutes;