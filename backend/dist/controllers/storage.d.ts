import { FastifyRequest, FastifyReply } from 'fastify';
import { FileUploadRequest, FileQueryParams, BulkFileOperation, SignedUrlRequest } from '../types/storage';
export declare class StorageController {
    private storageLogger;
    uploadFile(request: FastifyRequest<{
        Body: FileUploadRequest & {
            file: string;
            fileName: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    uploadMultipleFiles(request: FastifyRequest<{
        Body: {
            files: Array<{
                file: string;
                fileName: string;
            }>;
            projectId: string;
            fileType: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
            phaseId?: string;
            materialId?: string;
            description?: string;
            tags?: string[];
        };
    }>, reply: FastifyReply): Promise<void>;
    getFile(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getFiles(request: FastifyRequest<{
        Querystring: FileQueryParams;
    }>, reply: FastifyReply): Promise<void>;
    generateSignedUrl(request: FastifyRequest<{
        Params: {
            id: string;
        };
        Body: SignedUrlRequest;
    }>, reply: FastifyReply): Promise<void>;
    deleteFile(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    bulkFileOperation(request: FastifyRequest<{
        Body: BulkFileOperation;
    }>, reply: FastifyReply): Promise<void>;
    getStorageStatistics(request: FastifyRequest<{
        Querystring: {
            projectId?: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getProjectFiles(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
        Querystring: Partial<FileQueryParams>;
    }>, reply: FastifyReply): Promise<void>;
    uploadProgressPhoto(request: FastifyRequest<{
        Body: {
            projectId: string;
            phaseId: string;
            file: string;
            fileName: string;
            description?: string;
            location?: {
                latitude: number;
                longitude: number;
                address?: string;
            };
            progressPercentage?: number;
            notes?: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const _default: StorageController;
export default _default;
//# sourceMappingURL=storage.d.ts.map