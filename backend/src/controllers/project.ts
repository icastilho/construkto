import { FastifyRequest, FastifyReply } from 'fastify';
import { projectService } from '../services/project';
import { logger } from '../utils/logger';
import {
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectQueryParams,
  Project,
  ProjectWithDetails,
  ProjectStatistics
} from '../types/project';
import { ApiResponse } from '../types/auth';

export class ProjectController {
  private projectLogger = logger.child({ module: 'project-controller' });

  // Create new project
  async createProject(
    request: FastifyRequest<{ Body: CreateProjectRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const projectData = request.body;
      const project = await projectService.createProject(request.user.id, projectData);

      this.projectLogger.info('Project created successfully', {
        projectId: project.id,
        userId: request.user.id,
        projectName: project.name,
        operation: 'CREATE_PROJECT'
      });

      reply.status(201).send({
        success: true,
        data: project,
        message: 'Projeto criado com sucesso'
      } as ApiResponse<Project>);

    } catch (error) {
      this.projectLogger.error('Project creation failed', {
        userId: request.user?.id,
        error: error.message,
        operation: 'CREATE_PROJECT'
      });
      throw error;
    }
  }

  // Get project by ID
  async getProject(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: projectId } = request.params;
      const project = await projectService.getProjectById(projectId, request.user.id);

      if (!project) {
        return reply.status(404).send({
          success: false,
          message: 'Projeto não encontrado'
        });
      }

      reply.status(200).send({
        success: true,
        data: project,
        message: 'Projeto obtido com sucesso'
      } as ApiResponse<Project>);

    } catch (error) {
      this.projectLogger.error('Get project failed', {
        projectId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'GET_PROJECT'
      });
      throw error;
    }
  }

  // Get project with detailed information
  async getProjectDetails(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: projectId } = request.params;
      const projectDetails = await projectService.getProjectWithDetails(projectId, request.user.id);

      if (!projectDetails) {
        return reply.status(404).send({
          success: false,
          message: 'Projeto não encontrado'
        });
      }

      reply.status(200).send({
        success: true,
        data: projectDetails,
        message: 'Detalhes do projeto obtidos com sucesso'
      } as ApiResponse<ProjectWithDetails>);

    } catch (error) {
      this.projectLogger.error('Get project details failed', {
        projectId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'GET_PROJECT_DETAILS'
      });
      throw error;
    }
  }

  // Get user projects with filtering and pagination
  async getUserProjects(
    request: FastifyRequest<{ Querystring: ProjectQueryParams }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const queryParams = request.query;
      const result = await projectService.getUserProjects(request.user.id, queryParams);

      reply.status(200).send({
        success: true,
        data: result.projects,
        pagination: result.pagination,
        message: 'Projetos obtidos com sucesso'
      } as ApiResponse<Project[]>);

    } catch (error) {
      this.projectLogger.error('Get user projects failed', {
        userId: request.user?.id,
        error: error.message,
        operation: 'GET_USER_PROJECTS'
      });
      throw error;
    }
  }

  // Update project
  async updateProject(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: UpdateProjectRequest 
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: projectId } = request.params;
      const updateData = request.body;

      const updatedProject = await projectService.updateProject(
        projectId, 
        request.user.id, 
        updateData
      );

      this.projectLogger.info('Project updated successfully', {
        projectId,
        userId: request.user.id,
        updatedFields: Object.keys(updateData),
        operation: 'UPDATE_PROJECT'
      });

      reply.status(200).send({
        success: true,
        data: updatedProject,
        message: 'Projeto atualizado com sucesso'
      } as ApiResponse<Project>);

    } catch (error) {
      this.projectLogger.error('Project update failed', {
        projectId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'UPDATE_PROJECT'
      });
      throw error;
    }
  }

  // Delete project
  async deleteProject(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: projectId } = request.params;
      await projectService.deleteProject(projectId, request.user.id);

      this.projectLogger.info('Project deleted successfully', {
        projectId,
        userId: request.user.id,
        operation: 'DELETE_PROJECT'
      });

      reply.status(200).send({
        success: true,
        message: 'Projeto excluído com sucesso'
      } as ApiResponse);

    } catch (error) {
      this.projectLogger.error('Project deletion failed', {
        projectId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'DELETE_PROJECT'
      });
      throw error;
    }
  }

  // Get project phases
  async getProjectPhases(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: projectId } = request.params;

      // First verify project ownership
      const project = await projectService.getProjectById(projectId, request.user.id);
      if (!project) {
        return reply.status(404).send({
          success: false,
          message: 'Projeto não encontrado'
        });
      }

      const phases = await projectService.getProjectPhases(projectId);

      reply.status(200).send({
        success: true,
        data: phases,
        message: 'Fases do projeto obtidas com sucesso'
      } as ApiResponse);

    } catch (error) {
      this.projectLogger.error('Get project phases failed', {
        projectId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'GET_PROJECT_PHASES'
      });
      throw error;
    }
  }

  // Update phase status
  async updatePhaseStatus(
    request: FastifyRequest<{ 
      Params: { id: string; phaseId: string }; 
      Body: { status: 'not_started' | 'in_progress' | 'completed' }
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: projectId, phaseId } = request.params;
      const { status } = request.body;

      const updatedPhase = await projectService.updatePhaseStatus(
        phaseId,
        projectId,
        request.user.id,
        status
      );

      this.projectLogger.info('Phase status updated successfully', {
        phaseId,
        projectId,
        userId: request.user.id,
        newStatus: status,
        operation: 'UPDATE_PHASE_STATUS'
      });

      reply.status(200).send({
        success: true,
        data: updatedPhase,
        message: 'Status da fase atualizado com sucesso'
      } as ApiResponse);

    } catch (error) {
      this.projectLogger.error('Phase status update failed', {
        phaseId: request.params.phaseId,
        projectId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'UPDATE_PHASE_STATUS'
      });
      throw error;
    }
  }

  // Get user project statistics
  async getUserStatistics(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const statistics = await projectService.getUserProjectStatistics(request.user.id);

      reply.status(200).send({
        success: true,
        data: statistics,
        message: 'Estatísticas obtidas com sucesso'
      } as ApiResponse<ProjectStatistics>);

    } catch (error) {
      this.projectLogger.error('Get user statistics failed', {
        userId: request.user?.id,
        error: error.message,
        operation: 'GET_USER_STATISTICS'
      });
      throw error;
    }
  }

  // Health check for project service
  async healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      // Basic health check - could be expanded to check database connectivity
      reply.status(200).send({
        success: true,
        data: {
          service: 'project',
          status: 'healthy',
          timestamp: new Date().toISOString()
        },
        message: 'Serviço de projetos funcionando'
      } as ApiResponse);

    } catch (error) {
      reply.status(503).send({
        success: false,
        data: {
          service: 'project',
          status: 'unhealthy',
          timestamp: new Date().toISOString(),
          error: error.message
        },
        message: 'Serviço de projetos indisponível'
      } as ApiResponse);
    }
  }
}

export default new ProjectController();