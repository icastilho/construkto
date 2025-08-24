import { FastifyRequest, FastifyReply } from 'fastify';
import { CreateProgressPhotoRequest, CreateProgressUpdateRequest, ProgressPhotoQueryParams } from '../types/progress';
export declare class ProgressController {
    private progressLogger;
    createProgressPhoto(request: FastifyRequest<{
        Body: CreateProgressPhotoRequest;
    }>, reply: FastifyReply): Promise<void>;
    createProgressUpdate(request: FastifyRequest<{
        Body: CreateProgressUpdateRequest;
    }>, reply: FastifyReply): Promise<void>;
    getProgressPhotos(request: FastifyRequest<{
        Querystring: ProgressPhotoQueryParams;
    }>, reply: FastifyReply): Promise<void>;
    getProjectProgressPhotos(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
        Querystring: Partial<ProgressPhotoQueryParams>;
    }>, reply: FastifyReply): Promise<void>;
    getPhaseProgressPhotos(request: FastifyRequest<{
        Params: {
            projectId: string;
            phaseId: string;
        };
        Querystring: Partial<ProgressPhotoQueryParams>;
    }>, reply: FastifyReply): Promise<void>;
    getProgressTimeline(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getProgressAnalytics(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    quickProgressUpdate(request: FastifyRequest<{
        Body: {
            projectId: string;
            phaseId: string;
            percentage: number;
            notes?: string;
            photos?: Array<{
                file: string;
                fileName: string;
            }>;
        };
    }>, reply: FastifyReply): Promise<void>;
    getProgressDashboard(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    batchUploadPhotos(request: FastifyRequest<{
        Body: {
            projectId: string;
            phaseId: string;
            photos: Array<{
                file: string;
                fileName: string;
                description?: string;
                tags?: string[];
            }>;
            location?: {
                latitude: number;
                longitude: number;
                address?: string;
            };
            metadata?: any;
        };
    }>, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const _default: ProgressController;
export default _default;
//# sourceMappingURL=progress.d.ts.map