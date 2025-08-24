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
  signedUrl?: string; // For temporary access
  fileSize: number;
  mimeType: string;
  fileType: 'progress_photo' | 'receipt' | 'document' | 'profile_photo';
  projectId: string;
  phaseId?: string;
  materialId?: string;
  description?: string;
  tags?: string[];
  uploadedAt: Date;
  expiresAt?: Date; // For signed URLs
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
  totalSize: number; // in bytes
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
  storageUsed: number; // in MB
  storageLimit: number; // in MB
  storagePercentage: number;
}

export interface BulkFileOperation {
  operation: 'delete' | 'move' | 'update_tags' | 'update_type';
  fileIds: string[];
  targetProjectId?: string; // for move operation
  targetPhaseId?: string; // for move operation
  tags?: string[]; // for update_tags operation
  fileType?: 'progress_photo' | 'receipt' | 'document' | 'profile_photo'; // for update_type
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
  expirationMinutes?: number; // Default 60 minutes
  action?: 'read' | 'write'; // Default 'read'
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

// Brazilian construction document types
export const DOCUMENT_TYPES = {
  contract: 'Contrato',
  permit: 'Alvará/Licença',
  blueprint: 'Projeto/Planta',
  specification: 'Especificação Técnica',
  warranty: 'Garantia',
  invoice: 'Nota Fiscal',
  other: 'Outro'
} as const;

// File type configurations
export const FILE_TYPE_CONFIG = {
  progress_photo: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    folder: 'progress-photos',
    isPublic: false,
    defaultExpiration: 24 * 60 // 24 hours
  },
  receipt: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    folder: 'receipts',
    isPublic: false,
    defaultExpiration: 7 * 24 * 60 // 7 days
  },
  document: {
    maxSize: 50 * 1024 * 1024, // 50MB
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    folder: 'documents',
    isPublic: false,
    defaultExpiration: 30 * 24 * 60 // 30 days
  },
  profile_photo: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    folder: 'profiles',
    isPublic: true,
    defaultExpiration: null // No expiration for profile photos
  }
} as const;

export type FileTypeConfig = typeof FILE_TYPE_CONFIG;
export type FileType = keyof FileTypeConfig;