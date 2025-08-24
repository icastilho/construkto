import { FastifyInstance, FastifyPluginOptions, FastifyPluginCallback } from 'fastify';
import { projectController } from '../controllers/project';
import { authenticate } from '../middleware/auth';
import { validateSchema } from '../middleware/validation';
import { CreateProjectSchema, UpdateProjectSchema } from '../types/project';

export const projectRoutes: FastifyPluginCallback = (
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
  done: (error?: Error) => void
) => {
  // Apply authentication to all routes
  fastify.addHook('onRequest', authenticate);

  // Create project
  fastify.post<{ Body: CreateProjectSchema }>('/', {
    preValidation: validateSchema('body', CreateProjectSchema),
    handler: projectController.createProject
  });

  // Get all projects for authenticated user
  fastify.get('/', {
    handler: projectController.getProjects
  });

  // Get project by ID
  fastify.get<{ Params: { id: string } }>('/:id', {
    handler: projectController.getProjectById
  });

  // Update project
  fastify.put<{ 
    Params: { id: string }, 
    Body: UpdateProjectSchema 
  }>('/:id', {
    preValidation: validateSchema('body', UpdateProjectSchema),
    handler: projectController.updateProject
  });

  // Delete project
  fastify.delete<{ Params: { id: string } }>('/:id', {
    handler: projectController.deleteProject
  });

  // Get project statistics
  fastify.get<{ Params: { id: string } }>('/:id/stats', {
    handler: projectController.getProjectStats
  });

  done();
};