import { FastifyRequest, FastifyReply } from 'fastify';
import { storageService } from '../services/storage';
import { logger } from '../utils/logger';
import {
  FileUploadRequest,
  FileUploadResponse,
  FileQueryParams,
  StorageFile,
  FileStatistics,
  BulkFileOperation,
  SignedUrlRequest,
  FILE_TYPE_CONFIG
} from '../types/storage';
import { ApiResponse } from '../types/auth';

export class StorageController {
  private storageLogger = logger.child({ module: 'storage-controller' });

  // Upload single file
  async uploadFile(
    request: FastifyRequest<{ 
      Body: FileUploadRequest & { 
        file: string; // Base64 encoded file
        fileName: string;
      } 
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { file, fileName, ...uploadRequest } = request.body;

      // Validate base64 file
      if (!file || !file.includes(',')) {
        return reply.status(400).send({
          success: false,
          message: 'Arquivo inválido. Deve ser base64'
        });
      }

      // Extract file data from base64
      const base64Data = file.split(',')[1];
      const fileBuffer = Buffer.from(base64Data, 'base64');

      // Validate file size
      const fileTypeConfig = FILE_TYPE_CONFIG[uploadRequest.fileType];
      if (fileBuffer.length > fileTypeConfig.maxSize) {
        return reply.status(400).send({
          success: false,
          message: `Arquivo muito grande. Máximo ${fileTypeConfig.maxSize / (1024 * 1024)}MB para ${uploadRequest.fileType}`
        });
      }

      this.storageLogger.info('Starting file upload', {
        userId: request.user.id,
        projectId: uploadRequest.projectId,
        fileType: uploadRequest.fileType,
        fileName,
        fileSize: fileBuffer.length,
        operation: 'UPLOAD_FILE'
      });

      const uploadResult = await storageService.uploadFile(
        request.user.id,
        fileBuffer,
        uploadRequest,
        fileName
      );

      this.storageLogger.info('File uploaded successfully', {
        fileId: uploadResult.fileId,
        userId: request.user.id,
        projectId: uploadRequest.projectId,
        fileType: uploadRequest.fileType,
        operation: 'UPLOAD_FILE'
      });

      reply.status(201).send({
        success: true,
        data: uploadResult,
        message: 'Arquivo enviado com sucesso'
      } as ApiResponse<FileUploadResponse>);

    } catch (error) {
      this.storageLogger.error('File upload failed', {
        userId: request.user?.id,
        projectId: request.body?.projectId,
        error: error.message,
        operation: 'UPLOAD_FILE'
      });
      throw error;
    }
  }

  // Upload multiple files
  async uploadMultipleFiles(
    request: FastifyRequest<{ 
      Body: {
        files: Array<{ file: string; fileName: string; }>;
        projectId: string;
        fileType: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
        phaseId?: string;
        materialId?: string;
        description?: string;
        tags?: string[];
      }
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { files, ...commonData } = request.body;

      if (!files || files.length === 0) {
        return reply.status(400).send({
          success: false,
          message: 'Nenhum arquivo fornecido'
        });
      }

      if (files.length > 10) {
        return reply.status(400).send({
          success: false,
          message: 'Máximo 10 arquivos por upload'
        });
      }

      this.storageLogger.info('Starting multiple file upload', {
        userId: request.user.id,
        projectId: commonData.projectId,
        fileType: commonData.fileType,
        fileCount: files.length,
        operation: 'UPLOAD_MULTIPLE_FILES'
      });

      const uploadPromises = files.map(async ({ file, fileName }) => {
        try {
          const base64Data = file.split(',')[1];
          const fileBuffer = Buffer.from(base64Data, 'base64');

          return await storageService.uploadFile(
            request.user!.id,
            fileBuffer,
            { ...commonData, fileName },
            fileName
          );
        } catch (error) {
          this.storageLogger.warn('Individual file upload failed', {
            fileName,
            error: error.message
          });
          return { error: error.message, fileName };
        }
      });

      const results = await Promise.all(uploadPromises);
      const successful = results.filter(r => !('error' in r)) as FileUploadResponse[];
      const failed = results.filter(r => 'error' in r);

      this.storageLogger.info('Multiple file upload completed', {
        userId: request.user.id,
        successful: successful.length,
        failed: failed.length,
        operation: 'UPLOAD_MULTIPLE_FILES'
      });

      const statusCode = failed.length > 0 ? 207 : 201; // 207 Multi-Status if some failed

      reply.status(statusCode).send({
        success: failed.length === 0,
        data: {
          successful,
          failed,
          summary: {
            total: files.length,
            successful: successful.length,
            failed: failed.length
          }
        },
        message: failed.length === 0 
          ? `${successful.length} arquivos enviados com sucesso`
          : `${successful.length} arquivos enviados, ${failed.length} falharam`
      } as ApiResponse);

    } catch (error) {
      this.storageLogger.error('Multiple file upload failed', {
        userId: request.user?.id,
        error: error.message,
        operation: 'UPLOAD_MULTIPLE_FILES'
      });
      throw error;
    }
  }

  // Get file by ID
  async getFile(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: fileId } = request.params;
      const file = await storageService.getFileById(fileId, request.user.id);

      if (!file) {
        return reply.status(404).send({
          success: false,
          message: 'Arquivo não encontrado'
        });
      }

      reply.status(200).send({
        success: true,
        data: file,
        message: 'Arquivo obtido com sucesso'
      } as ApiResponse<StorageFile>);

    } catch (error) {
      this.storageLogger.error('Get file failed', {
        fileId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'GET_FILE'
      });
      throw error;
    }
  }

  // Get files with filtering and pagination
  async getFiles(
    request: FastifyRequest<{ Querystring: FileQueryParams }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const queryParams = request.query;
      const result = await storageService.getFiles(request.user.id, queryParams);

      reply.status(200).send({
        success: true,
        data: result.files,
        pagination: result.pagination,
        message: 'Arquivos obtidos com sucesso'
      } as ApiResponse<StorageFile[]>);

    } catch (error) {
      this.storageLogger.error('Get files failed', {
        userId: request.user?.id,
        queryParams: request.query,
        error: error.message,
        operation: 'GET_FILES'
      });
      throw error;
    }
  }

  // Generate signed URL for file access
  async generateSignedUrl(
    request: FastifyRequest<{ 
      Params: { id: string };
      Body: SignedUrlRequest 
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: fileId } = request.params;
      const signedUrlRequest = request.body;

      const signedUrl = await storageService.generateSignedUrl(
        fileId,
        request.user.id,
        signedUrlRequest
      );

      reply.status(200).send({
        success: true,
        data: {
          signedUrl,
          expiresAt: new Date(Date.now() + (signedUrlRequest.expirationMinutes || 60) * 60 * 1000)
        },
        message: 'URL assinada gerada com sucesso'
      } as ApiResponse);

    } catch (error) {
      this.storageLogger.error('Generate signed URL failed', {
        fileId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'GENERATE_SIGNED_URL'
      });
      throw error;
    }
  }

  // Delete file
  async deleteFile(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { id: fileId } = request.params;
      await storageService.deleteFile(fileId, request.user.id);

      this.storageLogger.info('File deleted successfully', {
        fileId,
        userId: request.user.id,
        operation: 'DELETE_FILE'
      });

      reply.status(200).send({
        success: true,
        message: 'Arquivo excluído com sucesso'
      } as ApiResponse);

    } catch (error) {
      this.storageLogger.error('Delete file failed', {
        fileId: request.params.id,
        userId: request.user?.id,
        error: error.message,
        operation: 'DELETE_FILE'
      });
      throw error;
    }
  }

  // Bulk file operations
  async bulkFileOperation(
    request: FastifyRequest<{ Body: BulkFileOperation }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const operation = request.body;

      if (!operation.fileIds || operation.fileIds.length === 0) {
        return reply.status(400).send({
          success: false,
          message: 'Nenhum arquivo selecionado'
        });
      }

      if (operation.fileIds.length > 50) {
        return reply.status(400).send({
          success: false,
          message: 'Máximo 50 arquivos por operação'
        });
      }

      this.storageLogger.info('Starting bulk file operation', {
        operation: operation.operation,
        fileCount: operation.fileIds.length,
        userId: request.user.id,
        operation: 'BULK_FILE_OPERATION'
      });

      const result = await storageService.bulkFileOperation(request.user.id, operation);

      const statusCode = result.failed > 0 ? 207 : 200; // 207 Multi-Status if some failed

      reply.status(statusCode).send({
        success: result.failed === 0,
        data: result,
        message: result.failed === 0 
          ? `${result.success} arquivos processados com sucesso`
          : `${result.success} arquivos processados, ${result.failed} falharam`
      } as ApiResponse);

    } catch (error) {
      this.storageLogger.error('Bulk file operation failed', {
        userId: request.user?.id,
        operation: request.body?.operation,
        error: error.message,
        operation: 'BULK_FILE_OPERATION'
      });
      throw error;
    }
  }

  // Get storage statistics
  async getStorageStatistics(
    request: FastifyRequest<{ 
      Querystring: { projectId?: string } 
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { projectId } = request.query;
      const statistics = await storageService.getStorageStatistics(request.user.id, projectId);

      reply.status(200).send({
        success: true,
        data: statistics,
        message: 'Estatísticas de armazenamento obtidas com sucesso'
      } as ApiResponse<FileStatistics>);

    } catch (error) {
      this.storageLogger.error('Get storage statistics failed', {
        userId: request.user?.id,
        projectId: request.query?.projectId,
        error: error.message,
        operation: 'GET_STORAGE_STATISTICS'
      });
      throw error;
    }
  }

  // Get project files (simplified endpoint)
  async getProjectFiles(
    request: FastifyRequest<{ 
      Params: { projectId: string };
      Querystring: Partial<FileQueryParams>
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { projectId } = request.params;
      const queryParams = {
        ...request.query,
        projectId
      } as FileQueryParams;

      const result = await storageService.getFiles(request.user.id, queryParams);

      reply.status(200).send({
        success: true,
        data: result.files,
        pagination: result.pagination,
        message: 'Arquivos do projeto obtidos com sucesso'
      } as ApiResponse<StorageFile[]>);

    } catch (error) {
      this.storageLogger.error('Get project files failed', {
        projectId: request.params.projectId,
        userId: request.user?.id,
        error: error.message,
        operation: 'GET_PROJECT_FILES'
      });
      throw error;
    }
  }

  // Upload progress photo with metadata
  async uploadProgressPhoto(
    request: FastifyRequest<{ 
      Body: {
        projectId: string;
        phaseId: string;
        file: string; // Base64 encoded
        fileName: string;
        description?: string;
        location?: {
          latitude: number;
          longitude: number;
          address?: string;
        };
        progressPercentage?: number;
        notes?: string;
      }
    }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { file, fileName, projectId, phaseId, location, progressPercentage, notes, description } = request.body;

      // Extract file data from base64
      const base64Data = file.split(',')[1];
      const fileBuffer = Buffer.from(base64Data, 'base64');

      // Create upload request with progress photo metadata
      const uploadRequest: FileUploadRequest = {
        projectId,
        phaseId,
        fileName,
        fileType: 'progress_photo',
        description: description || `Foto de progresso - ${new Date().toLocaleDateString('pt-BR')}`,
        tags: ['progress', 'photo', phaseId]
      };

      this.storageLogger.info('Uploading progress photo', {
        userId: request.user.id,
        projectId,
        phaseId,
        hasLocation: !!location,
        progressPercentage,
        operation: 'UPLOAD_PROGRESS_PHOTO'
      });

      const uploadResult = await storageService.uploadFile(
        request.user.id,
        fileBuffer,
        uploadRequest,
        fileName
      );

      // TODO: Update phase progress if progressPercentage is provided
      // This could be implemented as a separate service call

      reply.status(201).send({
        success: true,
        data: {
          ...uploadResult,
          metadata: {
            phaseId,
            location,
            progressPercentage,
            notes
          }
        },
        message: 'Foto de progresso enviada com sucesso'
      } as ApiResponse);

    } catch (error) {
      this.storageLogger.error('Progress photo upload failed', {
        userId: request.user?.id,
        projectId: request.body?.projectId,
        phaseId: request.body?.phaseId,
        error: error.message,
        operation: 'UPLOAD_PROGRESS_PHOTO'
      });
      throw error;
    }
  }

  // Health check for storage service
  async healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const isHealthy = await storageService.healthCheck();

      reply.status(isHealthy ? 200 : 503).send({
        success: isHealthy,
        data: {
          service: 'storage',
          status: isHealthy ? 'healthy' : 'unhealthy',
          timestamp: new Date().toISOString(),
          googleCloudStorage: isHealthy ? 'connected' : 'disconnected'
        },
        message: isHealthy 
          ? 'Serviço de armazenamento funcionando'
          : 'Serviço de armazenamento indisponível'
      } as ApiResponse);

    } catch (error) {
      reply.status(503).send({
        success: false,
        data: {
          service: 'storage',
          status: 'error',
          timestamp: new Date().toISOString(),
          error: error.message
        },
        message: 'Erro no serviço de armazenamento'
      } as ApiResponse);
    }
  }
}

export default new StorageController();