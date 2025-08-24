import { Project, Phase, ProjectWithDetails, ProjectStatistics, CreateProjectRequest, UpdateProjectRequest, ProjectQueryParams } from '../types/project';
export declare class ProjectService {
    private pool;
    private projectLogger;
    constructor();
    createProject(userId: string, projectData: CreateProjectRequest): Promise<Project>;
    getProjectById(projectId: string, userId: string): Promise<Project | null>;
    getProjectWithDetails(projectId: string, userId: string): Promise<ProjectWithDetails | null>;
    getUserProjects(userId: string, queryParams: ProjectQueryParams): Promise<{
        projects: Project[];
        pagination: any;
    }>;
    updateProject(projectId: string, userId: string, updateData: UpdateProjectRequest): Promise<Project>;
    deleteProject(projectId: string, userId: string): Promise<void>;
    getProjectPhases(projectId: string): Promise<Phase[]>;
    updatePhaseStatus(phaseId: string, projectId: string, userId: string, status: 'not_started' | 'in_progress' | 'completed'): Promise<Phase>;
    private calculateProjectStatistics;
    getUserProjectStatistics(userId: string): Promise<ProjectStatistics>;
    private mapProjectFromDb;
    private mapPhaseFromDb;
    private mapFieldToDb;
}
declare const _default: ProjectService;
export default _default;
//# sourceMappingURL=project.d.ts.map