import { FastifyRequest, FastifyReply } from 'fastify';
import { CreateProjectRequest, UpdateProjectRequest, ProjectQueryParams } from '../types/project';
export declare class ProjectController {
    private projectLogger;
    createProject(request: FastifyRequest<{
        Body: CreateProjectRequest;
    }>, reply: FastifyReply): Promise<void>;
    getProject(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getProjectDetails(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getUserProjects(request: FastifyRequest<{
        Querystring: ProjectQueryParams;
    }>, reply: FastifyReply): Promise<void>;
    updateProject(request: FastifyRequest<{
        Params: {
            id: string;
        };
        Body: UpdateProjectRequest;
    }>, reply: FastifyReply): Promise<void>;
    deleteProject(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getProjectPhases(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    updatePhaseStatus(request: FastifyRequest<{
        Params: {
            id: string;
            phaseId: string;
        };
        Body: {
            status: 'not_started' | 'in_progress' | 'completed';
        };
    }>, reply: FastifyReply): Promise<void>;
    getUserStatistics(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const _default: ProjectController;
export default _default;
//# sourceMappingURL=project.d.ts.map