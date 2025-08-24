import { OCRMaterial } from '../types/material';
export interface OCRResult {
    success: boolean;
    confidence: number;
    items: OCRMaterial[];
    rawText: string;
    supplier?: string;
    date?: Date;
    total?: number;
    processingTime: number;
    errors?: string[];
}
export interface OCRProcessingOptions {
    enhanceImage?: boolean;
    confidenceThreshold?: number;
    maxItems?: number;
    validatePrices?: boolean;
    language?: string;
}
export declare class OCRService {
    private client;
    private isInitialized;
    constructor();
    private initializeClient;
    processReceiptImage(imageBuffer: Buffer, options?: OCRProcessingOptions): Promise<OCRResult>;
    private processExtractedText;
    private extractItems;
    private parseItemMatch;
    private processItem;
    private extractSupplier;
    private extractDate;
    private extractTotal;
    private parsePrice;
    private parseQuantity;
    private cleanItemName;
    private enhanceItemName;
    private inferUnit;
    private categorizeMaterial;
    private calculateItemConfidence;
    private isLikelyConstructionMaterial;
    private isHeaderFooterLine;
    private isCommonReceiptKeyword;
    private enhanceImageForOCR;
    healthCheck(): Promise<boolean>;
}
declare const _default: OCRService;
export default _default;
//# sourceMappingURL=ocr.d.ts.map