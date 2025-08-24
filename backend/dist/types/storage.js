"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FILE_TYPE_CONFIG = exports.DOCUMENT_TYPES = void 0;
// Brazilian construction document types
exports.DOCUMENT_TYPES = {
    contract: 'Contrato',
    permit: 'Alvará/Licença',
    blueprint: 'Projeto/Planta',
    specification: 'Especificação Técnica',
    warranty: 'Garantia',
    invoice: 'Nota Fiscal',
    other: 'Outro'
};
// File type configurations
exports.FILE_TYPE_CONFIG = {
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
};
//# sourceMappingURL=storage.js.map