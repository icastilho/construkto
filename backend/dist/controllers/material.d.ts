import { FastifyRequest, FastifyReply } from 'fastify';
import { CreateMaterialRequest, UpdateMaterialRequest, MaterialQueryParams, BulkMaterialUpdate, OCRMaterial } from '../types/material';
export declare class MaterialController {
    private materialLogger;
    createMaterial(request: FastifyRequest<{
        Body: CreateMaterialRequest;
    }>, reply: FastifyReply): Promise<void>;
    createMaterialsFromOCR(request: FastifyRequest<{
        Body: {
            projectId: string;
            materials: OCRMaterial[];
            receiptPhotoUrl: string;
            supplier?: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getMaterial(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getMaterialDetails(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getMaterials(request: FastifyRequest<{
        Querystring: MaterialQueryParams;
    }>, reply: FastifyReply): Promise<void>;
    updateMaterial(request: FastifyRequest<{
        Params: {
            id: string;
        };
        Body: UpdateMaterialRequest;
    }>, reply: FastifyReply): Promise<void>;
    deleteMaterial(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    bulkUpdateMaterials(request: FastifyRequest<{
        Body: BulkMaterialUpdate;
    }>, reply: FastifyReply): Promise<void>;
    getProjectMaterialStatistics(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getMaterialCategories(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    updateMaterialStatus(request: FastifyRequest<{
        Params: {
            id: string;
        };
        Body: {
            status: 'planned' | 'bought' | 'used';
        };
    }>, reply: FastifyReply): Promise<void>;
    getProjectMaterials(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
        Querystring: Partial<MaterialQueryParams>;
    }>, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const _default: MaterialController;
export default _default;
//# sourceMappingURL=material.d.ts.map