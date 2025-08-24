import { FastifyRequest, FastifyReply } from 'fastify';
import { OCRProcessingOptions } from '../services/ocr';
export declare class OCRController {
    private ocrLogger;
    processReceiptImage(request: FastifyRequest<{
        Body: {
            projectId: string;
            image: string;
            options?: OCRProcessingOptions;
        };
    }>, reply: FastifyReply): Promise<void>;
    processReceiptAndCreateMaterials(request: FastifyRequest<{
        Body: {
            projectId: string;
            image: string;
            receiptPhotoUrl?: string;
            supplier?: string;
            options?: OCRProcessingOptions & {
                autoConfirm?: boolean;
            };
        };
    }>, reply: FastifyReply): Promise<void>;
    previewOCRResults(request: FastifyRequest<{
        Body: {
            image: string;
            options?: OCRProcessingOptions;
        };
    }>, reply: FastifyReply): Promise<void>;
    getOCRStatistics(request: FastifyRequest<{
        Querystring: {
            projectId?: string;
            startDate?: string;
            endDate?: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    testOCR(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const _default: OCRController;
export default _default;
//# sourceMappingURL=ocr.d.ts.map