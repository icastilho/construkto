import { StorageFile, FileUploadRequest, FileUploadResponse, FileQueryParams, FileStatistics, BulkFileOperation, BulkFileResult, SignedUrlRequest } from '../types/storage';
export declare class StorageService {
    private storage;
    private bucketName;
    private storageLogger;
    constructor();
    initializeBucket(): Promise<void>;
    uploadFile(userId: string, fileBuffer: Buffer, uploadRequest: FileUploadRequest, originalFileName: string): Promise<FileUploadResponse>;
    generateSignedUrl(fileId: string, userId: string, request: SignedUrlRequest): Promise<string>;
    getFileById(fileId: string, userId: string): Promise<StorageFile | null>;
    getFiles(userId: string, params: FileQueryParams): Promise<{
        files: StorageFile[];
        pagination: {
            total: number;
            limit: number;
            offset: number;
            hasMore: boolean;
        };
    }>;
    deleteFile(fileId: string, userId: string): Promise<void>;
    bulkFileOperation(userId: string, operation: BulkFileOperation): Promise<BulkFileResult>;
    getStorageStatistics(userId: string, projectId?: string): Promise<FileStatistics>;
    healthCheck(): Promise<boolean>;
    private saveFileRecord;
    private updateFileTags;
    private updateFileType;
    private moveFile;
    private mapDatabaseRowToFile;
    private getMimeType;
}
export declare const storageService: StorageService;
//# sourceMappingURL=storage.d.ts.map