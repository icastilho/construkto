"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OCRController = void 0;
const ocr_1 = require("../services/ocr");
const material_1 = require("../services/material");
const logger_1 = require("../utils/logger");
class OCRController {
    constructor() {
        this.ocrLogger = logger_1.logger.child({ module: 'ocr-controller' });
    }
    // Process receipt image and return OCR results
    async processReceiptImage(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId, image, options = {} } = request.body;
            // Validate base64 image
            if (!image || !image.startsWith('data:image/')) {
                return reply.status(400).send({
                    success: false,
                    message: 'Imagem inválida. Deve ser base64 com prefixo data:image/'
                });
            }
            // Extract image data from base64
            const base64Data = image.split(',')[1];
            if (!base64Data) {
                return reply.status(400).send({
                    success: false,
                    message: 'Dados da imagem inválidos'
                });
            }
            const imageBuffer = Buffer.from(base64Data, 'base64');
            // Validate image size (max 10MB)
            if (imageBuffer.length > 10 * 1024 * 1024) {
                return reply.status(400).send({
                    success: false,
                    message: 'Imagem muito grande. Máximo 10MB'
                });
            }
            this.ocrLogger.info('Starting OCR processing', {
                projectId,
                userId: request.user.id,
                imageSize: imageBuffer.length,
                options,
                operation: 'PROCESS_RECEIPT_IMAGE'
            });
            // Process image with OCR
            const ocrResult = await ocr_1.ocrService.processReceiptImage(imageBuffer, options);
            if (!ocrResult.success) {
                this.ocrLogger.warn('OCR processing failed', {
                    projectId,
                    userId: request.user.id,
                    errors: ocrResult.errors,
                    operation: 'PROCESS_RECEIPT_IMAGE'
                });
                return reply.status(422).send({
                    success: false,
                    message: 'Falha no processamento da imagem',
                    data: {
                        errors: ocrResult.errors,
                        rawText: ocrResult.rawText
                    }
                });
            }
            this.ocrLogger.info('OCR processing completed successfully', {
                projectId,
                userId: request.user.id,
                itemsFound: ocrResult.items.length,
                confidence: ocrResult.confidence,
                processingTime: ocrResult.processingTime,
                operation: 'PROCESS_RECEIPT_IMAGE'
            });
            reply.status(200).send({
                success: true,
                data: {
                    confidence: ocrResult.confidence,
                    items: ocrResult.items,
                    supplier: ocrResult.supplier,
                    date: ocrResult.date,
                    total: ocrResult.total,
                    processingTime: ocrResult.processingTime,
                    warnings: ocrResult.errors
                },
                message: `${ocrResult.items.length} materiais identificados com ${(ocrResult.confidence * 100).toFixed(1)}% de confiança`
            });
        }
        catch (error) {
            this.ocrLogger.error('OCR processing error', {
                projectId: request.body?.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'PROCESS_RECEIPT_IMAGE'
            });
            throw error;
        }
    }
    // Process receipt and automatically create materials
    async processReceiptAndCreateMaterials(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId, image, receiptPhotoUrl, supplier, options = {} } = request.body;
            const { autoConfirm = false, ...ocrOptions } = options;
            // Validate inputs
            if (!image || !image.startsWith('data:image/')) {
                return reply.status(400).send({
                    success: false,
                    message: 'Imagem inválida'
                });
            }
            const base64Data = image.split(',')[1];
            const imageBuffer = Buffer.from(base64Data, 'base64');
            this.ocrLogger.info('Starting OCR processing with material creation', {
                projectId,
                userId: request.user.id,
                autoConfirm,
                supplier,
                operation: 'PROCESS_AND_CREATE_MATERIALS'
            });
            // Process image with OCR
            const ocrResult = await ocr_1.ocrService.processReceiptImage(imageBuffer, ocrOptions);
            if (!ocrResult.success || ocrResult.items.length === 0) {
                return reply.status(422).send({
                    success: false,
                    message: 'Não foi possível identificar materiais na imagem',
                    data: {
                        confidence: ocrResult.confidence,
                        errors: ocrResult.errors,
                        processingTime: ocrResult.processingTime
                    }
                });
            }
            // Filter items by confidence if not auto-confirming
            let itemsToCreate = ocrResult.items;
            if (!autoConfirm) {
                const minConfidence = ocrOptions.confidenceThreshold || 0.7;
                itemsToCreate = ocrResult.items.filter(item => item.confidence >= minConfidence);
            }
            if (itemsToCreate.length === 0) {
                return reply.status(422).send({
                    success: false,
                    message: 'Nenhum material com confiança suficiente foi identificado',
                    data: {
                        allItems: ocrResult.items,
                        minConfidence: ocrOptions.confidenceThreshold || 0.7,
                        suggestion: 'Reduza o limite de confiança ou confirme manualmente'
                    }
                });
            }
            // Create materials from OCR results
            const createdMaterials = await material_1.materialService.createMaterialsFromOCR(request.user.id, projectId, itemsToCreate, receiptPhotoUrl || '', supplier || ocrResult.supplier);
            this.ocrLogger.info('Materials created successfully from OCR', {
                projectId,
                userId: request.user.id,
                materialCount: createdMaterials.length,
                ocrConfidence: ocrResult.confidence,
                operation: 'PROCESS_AND_CREATE_MATERIALS'
            });
            reply.status(201).send({
                success: true,
                data: {
                    materials: createdMaterials,
                    ocrResult: {
                        confidence: ocrResult.confidence,
                        allItems: ocrResult.items,
                        itemsCreated: itemsToCreate.length,
                        supplier: ocrResult.supplier,
                        date: ocrResult.date,
                        total: ocrResult.total,
                        processingTime: ocrResult.processingTime
                    }
                },
                message: `${createdMaterials.length} materiais criados automaticamente da nota fiscal`
            });
        }
        catch (error) {
            this.ocrLogger.error('OCR processing and material creation error', {
                projectId: request.body?.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'PROCESS_AND_CREATE_MATERIALS'
            });
            throw error;
        }
    }
    // Preview OCR results without creating materials
    async previewOCRResults(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { image, options = {} } = request.body;
            // Validate base64 image
            if (!image || !image.startsWith('data:image/')) {
                return reply.status(400).send({
                    success: false,
                    message: 'Imagem inválida'
                });
            }
            const base64Data = image.split(',')[1];
            const imageBuffer = Buffer.from(base64Data, 'base64');
            this.ocrLogger.info('Starting OCR preview', {
                userId: request.user.id,
                imageSize: imageBuffer.length,
                operation: 'PREVIEW_OCR'
            });
            // Process image with OCR (no material creation)
            const ocrResult = await ocr_1.ocrService.processReceiptImage(imageBuffer, {
                ...options,
                confidenceThreshold: 0.3 // Lower threshold for preview
            });
            reply.status(200).send({
                success: ocrResult.success,
                data: {
                    confidence: ocrResult.confidence,
                    items: ocrResult.items.map(item => ({
                        ...item,
                        selected: item.confidence >= (options.confidenceThreshold || 0.7)
                    })),
                    supplier: ocrResult.supplier,
                    date: ocrResult.date,
                    total: ocrResult.total,
                    processingTime: ocrResult.processingTime,
                    rawText: ocrResult.rawText.substring(0, 500) + '...', // Truncated for preview
                },
                message: ocrResult.success
                    ? `${ocrResult.items.length} itens identificados na imagem`
                    : 'Falha no processamento da imagem'
            });
        }
        catch (error) {
            this.ocrLogger.error('OCR preview error', {
                userId: request.user?.id,
                error: error.message,
                operation: 'PREVIEW_OCR'
            });
            throw error;
        }
    }
    // Get OCR processing statistics
    async getOCRStatistics(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            // For now, return mock statistics
            // TODO: Implement actual statistics from database
            const statistics = {
                totalProcessed: 0,
                averageConfidence: 0,
                successRate: 0,
                averageProcessingTime: 0,
                totalMaterialsCreated: 0,
                topSuppliers: [],
                confidenceDistribution: {
                    high: 0, // > 0.8
                    medium: 0, // 0.6 - 0.8
                    low: 0 // < 0.6
                }
            };
            reply.status(200).send({
                success: true,
                data: statistics,
                message: 'Estatísticas de OCR obtidas com sucesso'
            });
        }
        catch (error) {
            this.ocrLogger.error('Get OCR statistics error', {
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_OCR_STATISTICS'
            });
            throw error;
        }
    }
    // Health check for OCR service
    async healthCheck(request, reply) {
        try {
            const isHealthy = await ocr_1.ocrService.healthCheck();
            reply.status(isHealthy ? 200 : 503).send({
                success: isHealthy,
                data: {
                    service: 'ocr',
                    status: isHealthy ? 'healthy' : 'unhealthy',
                    timestamp: new Date().toISOString(),
                    googleCloudVision: isHealthy ? 'connected' : 'disconnected'
                },
                message: isHealthy
                    ? 'Serviço de OCR funcionando'
                    : 'Serviço de OCR indisponível'
            });
        }
        catch (error) {
            reply.status(503).send({
                success: false,
                data: {
                    service: 'ocr',
                    status: 'error',
                    timestamp: new Date().toISOString(),
                    error: error.message
                },
                message: 'Erro no serviço de OCR'
            });
        }
    }
    // Test OCR with sample receipt (development only)
    async testOCR(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            // Only allow in development
            if (process.env.NODE_ENV === 'production') {
                return reply.status(403).send({
                    success: false,
                    message: 'Endpoint disponível apenas em desenvolvimento'
                });
            }
            // Return test data
            const testResult = {
                confidence: 0.85,
                items: [
                    {
                        name: 'Cimento CP2 50kg',
                        quantity: 10,
                        unit: 'saco',
                        unitPrice: 25.00,
                        totalPrice: 250.00,
                        confidence: 0.9,
                        category: 'Material de Construção'
                    },
                    {
                        name: 'Areia média',
                        quantity: 2,
                        unit: 'm³',
                        unitPrice: 45.00,
                        totalPrice: 90.00,
                        confidence: 0.8,
                        category: 'Material de Construção'
                    }
                ],
                supplier: 'Depósito de Materiais ABC',
                total: 340.00,
                processingTime: 1250
            };
            reply.status(200).send({
                success: true,
                data: testResult,
                message: 'Teste de OCR - dados simulados'
            });
        }
        catch (error) {
            reply.status(500).send({
                success: false,
                message: 'Erro no teste de OCR'
            });
        }
    }
}
exports.OCRController = OCRController;
exports.default = new OCRController();
//# sourceMappingURL=ocr.js.map