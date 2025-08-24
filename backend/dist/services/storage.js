"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageService = exports.StorageService = void 0;
const storage_1 = require("@google-cloud/storage");
const uuid_1 = require("uuid");
const path_1 = __importDefault(require("path"));
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const storage_2 = require("../types/storage");
const environment_1 = require("../config/environment");
class StorageService {
    constructor() {
        this.storageLogger = logger_1.logger.child({ module: 'storage-service' });
        this.storage = new storage_1.Storage({
            projectId: environment_1.environment.googleCloud.projectId,
            keyFilename: environment_1.environment.googleCloud.keyFile
        });
        this.bucketName = environment_1.environment.googleCloud.storageBucket;
    }
    // Initialize storage bucket and setup CORS
    async initializeBucket() {
        try {
            const bucket = this.storage.bucket(this.bucketName);
            const [exists] = await bucket.exists();
            if (!exists) {
                await bucket.create({
                    location: 'US', // or 'southamerica-east1' for São Paulo
                    storageClass: 'STANDARD'
                });
                this.storageLogger.info('Storage bucket created', { bucketName: this.bucketName });
            }
            // Setup CORS for web access
            await bucket.setCorsConfiguration([
                {
                    origin: ['*'], // In production, restrict to your domain
                    method: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD'],
                    responseHeader: ['Content-Type', 'Authorization'],
                    maxAgeSeconds: 3600
                }
            ]);
            this.storageLogger.info('Storage service initialized successfully');
        }
        catch (error) {
            this.storageLogger.error('Failed to initialize storage bucket', {
                error: error.message,
                bucketName: this.bucketName
            });
            throw error;
        }
    }
    // Upload file to Google Cloud Storage
    async uploadFile(userId, fileBuffer, uploadRequest, originalFileName) {
        try {
            // Validate file type and size
            const fileTypeConfig = storage_2.FILE_TYPE_CONFIG[uploadRequest.fileType];
            if (fileBuffer.length > fileTypeConfig.maxSize) {
                throw new Error(`Arquivo muito grande. Máximo ${fileTypeConfig.maxSize / (1024 * 1024)}MB para ${uploadRequest.fileType}`);
            }
            // Generate unique file name
            const fileExtension = path_1.default.extname(originalFileName);
            const uniqueFileName = `${uploadRequest.fileType}/${uploadRequest.projectId}/${Date.now()}-${(0, uuid_1.v4)()}${fileExtension}`;
            // Upload to Google Cloud Storage
            const bucket = this.storage.bucket(this.bucketName);
            const file = bucket.file(uniqueFileName);
            await file.save(fileBuffer, {
                metadata: {
                    contentType: this.getMimeType(fileExtension),
                    cacheControl: 'public, max-age=3600',
                    metadata: {
                        userId,
                        projectId: uploadRequest.projectId,
                        fileType: uploadRequest.fileType,
                        originalFileName,
                        uploadedAt: new Date().toISOString()
                    }
                },
                public: fileTypeConfig.isPublic
            });
            // Get file URL
            const fileUrl = fileTypeConfig.isPublic
                ? `https://storage.googleapis.com/${this.bucketName}/${uniqueFileName}`
                : null;
            // Save file metadata to database
            const fileRecord = await this.saveFileRecord(userId, {
                fileName: uniqueFileName,
                originalName: originalFileName,
                fileUrl: fileUrl || '',
                filePath: uniqueFileName,
                fileSize: fileBuffer.length,
                mimeType: this.getMimeType(fileExtension),
                fileType: uploadRequest.fileType,
                projectId: uploadRequest.projectId,
                phaseId: uploadRequest.phaseId,
                materialId: uploadRequest.materialId,
                description: uploadRequest.description,
                tags: uploadRequest.tags,
                isPublic: fileTypeConfig.isPublic
            });
            this.storageLogger.info('File uploaded successfully', {
                fileId: fileRecord.id,
                fileName: uniqueFileName,
                userId,
                projectId: uploadRequest.projectId,
                fileType: uploadRequest.fileType,
                fileSize: fileBuffer.length
            });
            return {
                fileId: fileRecord.id,
                fileName: uniqueFileName,
                originalName: originalFileName,
                fileUrl: fileUrl || '',
                fileSize: fileBuffer.length,
                mimeType: this.getMimeType(fileExtension),
                fileType: uploadRequest.fileType,
                projectId: uploadRequest.projectId,
                phaseId: uploadRequest.phaseId,
                materialId: uploadRequest.materialId,
                description: uploadRequest.description,
                tags: uploadRequest.tags,
                uploadedAt: new Date()
            };
        }
        catch (error) {
            this.storageLogger.error('File upload failed', {
                userId,
                projectId: uploadRequest.projectId,
                fileType: uploadRequest.fileType,
                error: error.message
            });
            throw error;
        }
    }
    // Generate signed URL for private file access
    async generateSignedUrl(fileId, userId, request) {
        try {
            const fileRecord = await this.getFileById(fileId, userId);
            if (!fileRecord) {
                throw new Error('Arquivo não encontrado');
            }
            const bucket = this.storage.bucket(this.bucketName);
            const file = bucket.file(fileRecord.filePath);
            const options = {
                version: 'v4',
                action: request.action || 'read',
                expires: Date.now() + (request.expirationMinutes || 60) * 60 * 1000, // Default 1 hour
            };
            const [signedUrl] = await file.getSignedUrl(options);
            this.storageLogger.info('Signed URL generated', {
                fileId,
                userId,
                action: request.action,
                expirationMinutes: request.expirationMinutes
            });
            return signedUrl;
        }
        catch (error) {
            this.storageLogger.error('Failed to generate signed URL', {
                fileId,
                userId,
                error: error.message
            });
            throw error;
        }
    }
    // Get file by ID
    async getFileById(fileId, userId) {
        try {
            const query = `
        SELECT 
          f.*,
          p.name as project_name
        FROM files f
        LEFT JOIN projects p ON f.project_id = p.id
        WHERE f.id = $1 AND f.user_id = $2
      `;
            const result = await database_1.database.query(query, [fileId, userId]);
            if (result.rows.length === 0) {
                return null;
            }
            const row = result.rows[0];
            return this.mapDatabaseRowToFile(row);
        }
        catch (error) {
            this.storageLogger.error('Failed to get file by ID', {
                fileId,
                userId,
                error: error.message
            });
            throw error;
        }
    }
    // Get files with filtering and pagination
    async getFiles(userId, params) {
        try {
            const limit = Math.min(params.limit || 20, 100);
            const offset = params.offset || 0;
            // Build query conditions
            const conditions = ['f.user_id = $1'];
            const values = [userId];
            let paramCount = 1;
            if (params.projectId) {
                paramCount++;
                conditions.push(`f.project_id = $${paramCount}`);
                values.push(params.projectId);
            }
            if (params.phaseId) {
                paramCount++;
                conditions.push(`f.phase_id = $${paramCount}`);
                values.push(params.phaseId);
            }
            if (params.materialId) {
                paramCount++;
                conditions.push(`f.material_id = $${paramCount}`);
                values.push(params.materialId);
            }
            if (params.fileType) {
                paramCount++;
                conditions.push(`f.file_type = $${paramCount}`);
                values.push(params.fileType);
            }
            if (params.startDate) {
                paramCount++;
                conditions.push(`f.uploaded_at >= $${paramCount}`);
                values.push(params.startDate);
            }
            if (params.endDate) {
                paramCount++;
                conditions.push(`f.uploaded_at <= $${paramCount}`);
                values.push(params.endDate);
            }
            if (params.tags && params.tags.length > 0) {
                paramCount++;
                conditions.push(`f.tags && $${paramCount}`);
                values.push(params.tags);
            }
            const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
            const sortBy = params.sortBy || 'uploaded_at';
            const sortOrder = params.sortOrder || 'desc';
            // Count query
            const countQuery = `
        SELECT COUNT(*) as total
        FROM files f
        ${whereClause}
      `;
            // Data query
            const dataQuery = `
        SELECT 
          f.*,
          p.name as project_name,
          ph.name as phase_name,
          m.name as material_name
        FROM files f
        LEFT JOIN projects p ON f.project_id = p.id
        LEFT JOIN phases ph ON f.phase_id = ph.id
        LEFT JOIN materials m ON f.material_id = m.id
        ${whereClause}
        ORDER BY f.${sortBy} ${sortOrder}
        LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
      `;
            values.push(limit, offset);
            const [countResult, dataResult] = await Promise.all([
                database_1.database.query(countQuery, values.slice(0, -2)),
                database_1.database.query(dataQuery, values)
            ]);
            const total = parseInt(countResult.rows[0].total);
            const files = dataResult.rows.map(row => this.mapDatabaseRowToFile(row));
            return {
                files,
                pagination: {
                    total,
                    limit,
                    offset,
                    hasMore: offset + limit < total
                }
            };
        }
        catch (error) {
            this.storageLogger.error('Failed to get files', {
                userId,
                params,
                error: error.message
            });
            throw error;
        }
    }
    // Delete file
    async deleteFile(fileId, userId) {
        try {
            const fileRecord = await this.getFileById(fileId, userId);
            if (!fileRecord) {
                throw new Error('Arquivo não encontrado');
            }
            // Delete from Google Cloud Storage
            const bucket = this.storage.bucket(this.bucketName);
            const file = bucket.file(fileRecord.filePath);
            try {
                await file.delete();
            }
            catch (error) {
                // Log but don't fail if file doesn't exist in storage
                this.storageLogger.warn('File not found in storage during deletion', {
                    fileId,
                    filePath: fileRecord.filePath,
                    error: error.message
                });
            }
            // Delete from database
            await database_1.database.query('DELETE FROM files WHERE id = $1 AND user_id = $2', [fileId, userId]);
            this.storageLogger.info('File deleted successfully', {
                fileId,
                userId,
                fileName: fileRecord.fileName
            });
        }
        catch (error) {
            this.storageLogger.error('Failed to delete file', {
                fileId,
                userId,
                error: error.message
            });
            throw error;
        }
    }
    // Bulk file operations
    async bulkFileOperation(userId, operation) {
        const result = {
            success: 0,
            failed: 0,
            errors: []
        };
        for (const fileId of operation.fileIds) {
            try {
                switch (operation.operation) {
                    case 'delete':
                        await this.deleteFile(fileId, userId);
                        break;
                    case 'update_tags':
                        if (operation.tags) {
                            await this.updateFileTags(fileId, userId, operation.tags);
                        }
                        break;
                    case 'update_type':
                        if (operation.fileType) {
                            await this.updateFileType(fileId, userId, operation.fileType);
                        }
                        break;
                    case 'move':
                        if (operation.targetProjectId) {
                            await this.moveFile(fileId, userId, operation.targetProjectId, operation.targetPhaseId);
                        }
                        break;
                }
                result.success++;
            }
            catch (error) {
                result.failed++;
                result.errors.push({
                    fileId,
                    error: error.message
                });
            }
        }
        this.storageLogger.info('Bulk file operation completed', {
            operation: operation.operation,
            userId,
            totalFiles: operation.fileIds.length,
            success: result.success,
            failed: result.failed
        });
        return result;
    }
    // Get storage statistics
    async getStorageStatistics(userId, projectId) {
        try {
            let conditions = 'WHERE user_id = $1';
            const values = [userId];
            if (projectId) {
                conditions += ' AND project_id = $2';
                values.push(projectId);
            }
            const query = `
        SELECT 
          COUNT(*) as total_files,
          SUM(file_size) as total_size,
          AVG(file_size) as average_file_size,
          COUNT(CASE WHEN file_type = 'progress_photo' THEN 1 END) as progress_photos,
          COUNT(CASE WHEN file_type = 'receipt' THEN 1 END) as receipts,
          COUNT(CASE WHEN file_type = 'document' THEN 1 END) as documents,
          COUNT(CASE WHEN file_type = 'profile_photo' THEN 1 END) as profile_photos,
          SUM(CASE WHEN file_type = 'progress_photo' THEN file_size ELSE 0 END) as progress_photos_size,
          SUM(CASE WHEN file_type = 'receipt' THEN file_size ELSE 0 END) as receipts_size,
          SUM(CASE WHEN file_type = 'document' THEN file_size ELSE 0 END) as documents_size,
          SUM(CASE WHEN file_type = 'profile_photo' THEN file_size ELSE 0 END) as profile_photos_size
        FROM files
        ${conditions}
      `;
            const result = await database_1.database.query(query, values);
            const row = result.rows[0];
            const totalSizeBytes = parseInt(row.total_size || '0');
            const totalSizeMB = totalSizeBytes / (1024 * 1024);
            const storageLimitMB = 1000; // 1GB default limit
            return {
                totalFiles: parseInt(row.total_files),
                totalSize: totalSizeBytes,
                averageFileSize: parseFloat(row.average_file_size || '0'),
                filesByType: {
                    progress_photo: parseInt(row.progress_photos || '0'),
                    receipt: parseInt(row.receipts || '0'),
                    document: parseInt(row.documents || '0'),
                    profile_photo: parseInt(row.profile_photos || '0')
                },
                sizeByType: {
                    progress_photo: parseInt(row.progress_photos_size || '0'),
                    receipt: parseInt(row.receipts_size || '0'),
                    document: parseInt(row.documents_size || '0'),
                    profile_photo: parseInt(row.profile_photos_size || '0')
                },
                storageUsed: totalSizeMB,
                storageLimit: storageLimitMB,
                storagePercentage: (totalSizeMB / storageLimitMB) * 100
            };
        }
        catch (error) {
            this.storageLogger.error('Failed to get storage statistics', {
                userId,
                projectId,
                error: error.message
            });
            throw error;
        }
    }
    // Health check
    async healthCheck() {
        try {
            const bucket = this.storage.bucket(this.bucketName);
            const [exists] = await bucket.exists();
            return exists;
        }
        catch (error) {
            this.storageLogger.error('Storage health check failed', {
                error: error.message
            });
            return false;
        }
    }
    // Private helper methods
    async saveFileRecord(userId, fileData) {
        const query = `
      INSERT INTO files (
        id, file_name, original_name, file_url, file_path, file_size, 
        mime_type, file_type, project_id, phase_id, material_id, 
        user_id, description, tags, is_public, uploaded_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW()
      ) RETURNING *
    `;
        const fileId = (0, uuid_1.v4)();
        const values = [
            fileId,
            fileData.fileName,
            fileData.originalName,
            fileData.fileUrl,
            fileData.filePath,
            fileData.fileSize,
            fileData.mimeType,
            fileData.fileType,
            fileData.projectId,
            fileData.phaseId || null,
            fileData.materialId || null,
            userId,
            fileData.description || null,
            fileData.tags || null,
            fileData.isPublic || false
        ];
        const result = await database_1.database.query(query, values);
        return this.mapDatabaseRowToFile(result.rows[0]);
    }
    async updateFileTags(fileId, userId, tags) {
        await database_1.database.query('UPDATE files SET tags = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3', [tags, fileId, userId]);
    }
    async updateFileType(fileId, userId, fileType) {
        await database_1.database.query('UPDATE files SET file_type = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3', [fileType, fileId, userId]);
    }
    async moveFile(fileId, userId, targetProjectId, targetPhaseId) {
        await database_1.database.query('UPDATE files SET project_id = $1, phase_id = $2, updated_at = NOW() WHERE id = $3 AND user_id = $4', [targetProjectId, targetPhaseId || null, fileId, userId]);
    }
    mapDatabaseRowToFile(row) {
        return {
            id: row.id,
            fileName: row.file_name,
            originalName: row.original_name,
            fileUrl: row.file_url,
            filePath: row.file_path,
            fileSize: row.file_size,
            mimeType: row.mime_type,
            fileType: row.file_type,
            projectId: row.project_id,
            phaseId: row.phase_id,
            materialId: row.material_id,
            userId: row.user_id,
            description: row.description,
            tags: row.tags,
            metadata: row.metadata,
            isPublic: row.is_public,
            uploadedAt: row.uploaded_at,
            updatedAt: row.updated_at
        };
    }
    getMimeType(fileExtension) {
        const mimeTypes = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.webp': 'image/webp',
            '.pdf': 'application/pdf',
            '.doc': 'application/msword',
            '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        };
        return mimeTypes[fileExtension.toLowerCase()] || 'application/octet-stream';
    }
}
exports.StorageService = StorageService;
exports.storageService = new StorageService();
//# sourceMappingURL=storage.js.map