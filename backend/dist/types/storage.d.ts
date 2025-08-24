export interface FileUploadRequest {
    projectId: string;
    fileName: string;
    fileType: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
    phaseId?: string;
    materialId?: string;
    description?: string;
    tags?: string[];
}
export interface FileUploadResponse {
    fileId: string;
    fileName: string;
    originalName: string;
    fileUrl: string;
    signedUrl?: string;
    fileSize: number;
    mimeType: string;
    fileType: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
    projectId: string;
    phaseId?: string;
    materialId?: string;
    description?: string;
    tags?: string[];
    uploadedAt: Date;
    expiresAt?: Date;
}
export interface StorageFile {
    id: string;
    fileName: string;
    originalName: string;
    fileUrl: string;
    filePath: string;
    fileSize: number;
    mimeType: string;
    fileType: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
    projectId: string;
    phaseId?: string;
    materialId?: string;
    userId: string;
    description?: string;
    tags?: string[];
    metadata?: Record<string, any>;
    isPublic: boolean;
    uploadedAt: Date;
    updatedAt: Date;
}
export interface FileQueryParams {
    projectId?: string;
    phaseId?: string;
    materialId?: string;
    fileType?: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
    tags?: string[];
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
    sortBy?: 'uploadedAt' | 'fileName' | 'fileSize';
    sortOrder?: 'asc' | 'desc';
}
export interface FileStatistics {
    totalFiles: number;
    totalSize: number;
    averageFileSize: number;
    filesByType: {
        progress_photo: number;
        receipt: number;
        document: number;
        profile_photo: number;
    };
    sizeByType: {
        progress_photo: number;
        receipt: number;
        document: number;
        profile_photo: number;
    };
    storageUsed: number;
    storageLimit: number;
    storagePercentage: number;
}
export interface BulkFileOperation {
    operation: 'delete' | 'move' | 'update_tags' | 'update_type';
    fileIds: string[];
    targetProjectId?: string;
    targetPhaseId?: string;
    tags?: string[];
    fileType?: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
}
export interface BulkFileResult {
    success: number;
    failed: number;
    errors: Array<{
        fileId: string;
        error: string;
    }>;
}
export interface SignedUrlRequest {
    fileId: string;
    expirationMinutes?: number;
    action?: 'read' | 'write';
}
export interface ProgressPhotoMetadata {
    phaseId: string;
    phaseName: string;
    progressPercentage?: number;
    location?: {
        latitude: number;
        longitude: number;
        address?: string;
    };
    weather?: {
        condition: string;
        temperature: number;
        humidity: number;
    };
    workersPresent?: number;
    notes?: string;
}
export interface ReceiptMetadata {
    materialId?: string;
    supplier?: string;
    totalAmount?: number;
    purchaseDate?: Date;
    invoiceNumber?: string;
    ocrProcessed?: boolean;
    ocrConfidence?: number;
    itemsCount?: number;
}
export interface DocumentMetadata {
    documentType: 'contract' | 'permit' | 'blueprint' | 'specification' | 'warranty' | 'invoice' | 'other';
    documentNumber?: string;
    issueDate?: Date;
    expiryDate?: Date;
    issuer?: string;
    isOfficial?: boolean;
    needsRenewal?: boolean;
}
export declare const DOCUMENT_TYPES: {
    readonly contract: "Contrato";
    readonly permit: "Alvará/Licença";
    readonly blueprint: "Projeto/Planta";
    readonly specification: "Especificação Técnica";
    readonly warranty: "Garantia";
    readonly invoice: "Nota Fiscal";
    readonly other: "Outro";
};
export declare const FILE_TYPE_CONFIG: {
    readonly progress_photo: {
        readonly maxSize: number;
        readonly allowedMimeTypes: readonly ["image/jpeg", "image/png", "image/webp"];
        readonly folder: "progress-photos";
        readonly isPublic: false;
        readonly defaultExpiration: number;
    };
    readonly receipt: {
        readonly maxSize: number;
        readonly allowedMimeTypes: readonly ["image/jpeg", "image/png", "image/webp", "application/pdf"];
        readonly folder: "receipts";
        readonly isPublic: false;
        readonly defaultExpiration: number;
    };
    readonly document: {
        readonly maxSize: number;
        readonly allowedMimeTypes: readonly ["application/pdf", "image/jpeg", "image/png", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
        readonly folder: "documents";
        readonly isPublic: false;
        readonly defaultExpiration: number;
    };
    readonly profile_photo: {
        readonly maxSize: number;
        readonly allowedMimeTypes: readonly ["image/jpeg", "image/png", "image/webp"];
        readonly folder: "profiles";
        readonly isPublic: true;
        readonly defaultExpiration: any;
    };
};
export type FileTypeConfig = typeof FILE_TYPE_CONFIG;
export type FileType = keyof FileTypeConfig;
//# sourceMappingURL=storage.d.ts.map