"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataSubjectRightsManager = exports.ConsentManager = exports.DataSubjectRights = exports.DataSensitivity = exports.LegalBasis = exports.DataProcessingPurpose = void 0;
exports.DataClassification = DataClassification;
exports.lgpdMiddleware = lgpdMiddleware;
const crypto_1 = require("crypto");
// Default LGPD configuration
const defaultLGPDConfig = {
    enableConsentTracking: true,
    enableDataMinimization: true,
    enablePurposeLimitation: true,
    enableRetentionLimits: true,
    auditLogRetention: 365, // 1 year
    anonymizationAfter: 1095, // 3 years
};
// Data processing purposes according to LGPD
var DataProcessingPurpose;
(function (DataProcessingPurpose) {
    DataProcessingPurpose["AUTHENTICATION"] = "authentication";
    DataProcessingPurpose["SERVICE_DELIVERY"] = "service_delivery";
    DataProcessingPurpose["COMMUNICATION"] = "communication";
    DataProcessingPurpose["ANALYTICS"] = "analytics";
    DataProcessingPurpose["LEGAL_COMPLIANCE"] = "legal_compliance";
    DataProcessingPurpose["SECURITY"] = "security";
    DataProcessingPurpose["MARKETING"] = "marketing";
    DataProcessingPurpose["RESEARCH"] = "research";
})(DataProcessingPurpose || (exports.DataProcessingPurpose = DataProcessingPurpose = {}));
// Legal basis for data processing (LGPD Article 7)
var LegalBasis;
(function (LegalBasis) {
    LegalBasis["CONSENT"] = "consent";
    LegalBasis["CONTRACT"] = "contract";
    LegalBasis["LEGAL_OBLIGATION"] = "legal_obligation";
    LegalBasis["VITAL_INTERESTS"] = "vital_interests";
    LegalBasis["PUBLIC_INTEREST"] = "public_interest";
    LegalBasis["LEGITIMATE_INTEREST"] = "legitimate_interest";
    LegalBasis["CREDIT_PROTECTION"] = "credit_protection";
    LegalBasis["HEALTH_PROTECTION"] = "health_protection";
    LegalBasis["FRAUD_PREVENTION"] = "fraud_prevention";
})(LegalBasis || (exports.LegalBasis = LegalBasis = {}));
// Data sensitivity levels
var DataSensitivity;
(function (DataSensitivity) {
    DataSensitivity["PUBLIC"] = "public";
    DataSensitivity["INTERNAL"] = "internal";
    DataSensitivity["CONFIDENTIAL"] = "confidential";
    DataSensitivity["SENSITIVE"] = "sensitive";
})(DataSensitivity || (exports.DataSensitivity = DataSensitivity = {}));
// Data subject rights (LGPD Chapter III)
var DataSubjectRights;
(function (DataSubjectRights) {
    DataSubjectRights["ACCESS"] = "access";
    DataSubjectRights["RECTIFICATION"] = "rectification";
    DataSubjectRights["DELETION"] = "deletion";
    DataSubjectRights["PORTABILITY"] = "portability";
    DataSubjectRights["ANONYMIZATION"] = "anonymization";
    DataSubjectRights["INFORMATION"] = "information";
    DataSubjectRights["OPPOSITION"] = "opposition";
    DataSubjectRights["AUTOMATED_DECISION"] = "automated_decision";
})(DataSubjectRights || (exports.DataSubjectRights = DataSubjectRights = {}));
// Data classification decorator
function DataClassification(sensitivity, purposes, legalBasis, retentionDays) {
    return function (target, propertyKey, descriptor) {
        // Store metadata for LGPD compliance
        const metadata = {
            sensitivity,
            purposes,
            legalBasis,
            retentionDays,
            field: propertyKey,
        };
        // Add to class metadata
        if (!target.constructor._lgpdMetadata) {
            target.constructor._lgpdMetadata = {};
        }
        target.constructor._lgpdMetadata[propertyKey] = metadata;
        return descriptor;
    };
}
// LGPD compliance middleware
async function lgpdMiddleware(fastify, config = {}) {
    const lgpdConfig = { ...defaultLGPDConfig, ...config };
    // Add LGPD context to request
    fastify.decorateRequest('lgpd', {
        purpose: undefined,
        legalBasis: undefined,
        consentRequired: false,
        dataTypes: [],
        logProcessing: true,
    });
    // Data processing logging hook
    if (lgpdConfig.enableConsentTracking) {
        fastify.addHook('onRequest', async (request, reply) => {
            // Skip logging for health checks and static assets
            if (isExcludedPath(request.url))
                return;
            // Determine data processing context
            const context = determineProcessingContext(request);
            // Add to request context
            request.lgpd = {
                ...context,
                requestId: request.security?.requestId || (0, crypto_1.randomUUID)(),
                timestamp: new Date(),
            };
        });
    }
    // Data processing audit logging
    fastify.addHook('onResponse', async (request, reply) => {
        const lgpdContext = request.lgpd;
        if (lgpdContext?.logProcessing && !isExcludedPath(request.url)) {
            await logDataProcessing({
                id: (0, crypto_1.randomUUID)(),
                userId: request.user?.id,
                operation: mapMethodToOperation(request.method),
                dataType: lgpdContext.dataTypes.join(',') || 'general',
                purpose: lgpdContext.purpose || DataProcessingPurpose.SERVICE_DELIVERY,
                legalBasis: lgpdContext.legalBasis || LegalBasis.LEGITIMATE_INTEREST,
                timestamp: new Date(),
                ipAddress: request.security?.ipAddress || request.ip,
                userAgent: request.security?.userAgent || 'unknown',
                requestId: request.security?.requestId || (0, crypto_1.randomUUID)(),
                sensitivityLevel: DataSensitivity.INTERNAL,
            });
        }
    });
    // Data minimization hook
    if (lgpdConfig.enableDataMinimization) {
        fastify.addHook('onSend', async (request, reply, payload) => {
            // Apply data minimization to response
            if (reply.statusCode >= 200 && reply.statusCode < 300) {
                return minimizeResponseData(payload, request.lgpd);
            }
            return payload;
        });
    }
}
// Consent management functions
class ConsentManager {
    static async recordConsent(consent) {
        const consentRecord = {
            id: (0, crypto_1.randomUUID)(),
            ...consent,
        };
        // Store consent record (implement with your database)
        // await saveConsentRecord(consentRecord);
        return consentRecord;
    }
    static async withdrawConsent(userId, purpose) {
        // Update consent record with withdrawal date
        // await updateConsentRecord(userId, purpose, { withdrawnDate: new Date() });
    }
    static async checkConsent(userId, purpose) {
        // Check if user has given valid consent for the purpose
        // const consent = await getConsentRecord(userId, purpose);
        // return consent?.consentGiven && !consent.withdrawnDate;
        return true; // Placeholder
    }
    static async getConsentHistory(userId) {
        // Get all consent records for user
        // return await getConsentRecords(userId);
        return []; // Placeholder
    }
}
exports.ConsentManager = ConsentManager;
// Data subject rights implementation
class DataSubjectRightsManager {
    static async handleAccessRequest(userId) {
        // Compile all data associated with the user
        const userData = {
            personalData: await getUserPersonalData(userId),
            processingActivities: await getProcessingActivities(userId),
            consentHistory: await ConsentManager.getConsentHistory(userId),
            dataRetention: await getDataRetentionInfo(userId),
        };
        // Log the access request
        await this.logRightsExercise(userId, DataSubjectRights.ACCESS);
        return userData;
    }
    static async handleDeletionRequest(userId) {
        // Check if deletion is possible (legal obligations, etc.)
        const canDelete = await this.canDeleteUserData(userId);
        if (!canDelete.allowed) {
            throw new Error(`Data deletion not allowed: ${canDelete.reason}`);
        }
        // Anonymize or delete user data
        await this.anonymizeUserData(userId);
        // Log the deletion request
        await this.logRightsExercise(userId, DataSubjectRights.DELETION);
    }
    static async handlePortabilityRequest(userId) {
        // Export user data in structured format
        const exportData = await this.exportUserData(userId);
        // Log the portability request
        await this.logRightsExercise(userId, DataSubjectRights.PORTABILITY);
        return exportData;
    }
    static async handleRectificationRequest(userId, corrections) {
        // Update user data with corrections
        await this.updateUserData(userId, corrections);
        // Log the rectification request
        await this.logRightsExercise(userId, DataSubjectRights.RECTIFICATION);
    }
    static async logRightsExercise(userId, right) {
        // Log data subject rights exercise for audit
        const log = {
            id: (0, crypto_1.randomUUID)(),
            userId,
            right,
            timestamp: new Date(),
            processed: true,
        };
        // Save to audit log
        // await saveRightsExerciseLog(log);
    }
    static async canDeleteUserData(userId) {
        // Check legal obligations, active contracts, etc.
        // This is business logic specific to your application
        return { allowed: true };
    }
    static async anonymizeUserData(userId) {
        // Implement data anonymization logic
        // Replace identifying information while preserving statistical value
    }
    static async exportUserData(userId) {
        // Export user data in machine-readable format
        return {};
    }
    static async updateUserData(userId, corrections) {
        // Update user data with corrections
    }
}
exports.DataSubjectRightsManager = DataSubjectRightsManager;
// Utility functions
function isExcludedPath(url) {
    const excludedPaths = [
        '/health',
        '/api/v1/health',
        '/favicon.ico',
        '/robots.txt',
        '/static/',
    ];
    return excludedPaths.some(path => url.startsWith(path));
}
function determineProcessingContext(request) {
    const url = request.url;
    const method = request.method;
    // Determine data processing context based on endpoint
    if (url.includes('/auth/')) {
        return {
            purpose: DataProcessingPurpose.AUTHENTICATION,
            legalBasis: LegalBasis.CONTRACT,
            dataTypes: ['email', 'password', 'ip_address'],
            consentRequired: false,
        };
    }
    if (url.includes('/projects/') || url.includes('/materials/')) {
        return {
            purpose: DataProcessingPurpose.SERVICE_DELIVERY,
            legalBasis: LegalBasis.CONTRACT,
            dataTypes: ['project_data', 'financial_data'],
            consentRequired: false,
        };
    }
    if (url.includes('/analytics/') || url.includes('/reports/')) {
        return {
            purpose: DataProcessingPurpose.ANALYTICS,
            legalBasis: LegalBasis.LEGITIMATE_INTEREST,
            dataTypes: ['usage_data', 'performance_data'],
            consentRequired: true,
        };
    }
    return {
        purpose: DataProcessingPurpose.SERVICE_DELIVERY,
        legalBasis: LegalBasis.LEGITIMATE_INTEREST,
        dataTypes: ['general'],
        consentRequired: false,
    };
}
function mapMethodToOperation(method) {
    switch (method.toUpperCase()) {
        case 'POST': return 'create';
        case 'GET': return 'read';
        case 'PUT':
        case 'PATCH': return 'update';
        case 'DELETE': return 'delete';
        default: return 'read';
    }
}
function minimizeResponseData(payload, lgpdContext) {
    // Implement data minimization logic
    // Remove unnecessary fields based on purpose and legal basis
    if (typeof payload === 'string') {
        try {
            const data = JSON.parse(payload);
            const minimized = applyDataMinimization(data, lgpdContext);
            return JSON.stringify(minimized);
        }
        catch {
            return payload;
        }
    }
    return applyDataMinimization(payload, lgpdContext);
}
function applyDataMinimization(data, context) {
    // Apply principle of data minimization
    // Only return data necessary for the stated purpose
    if (!data || typeof data !== 'object')
        return data;
    // Remove sensitive fields if not necessary for the purpose
    const sensitiveFields = ['password', 'ssn', 'cpf', 'credit_card'];
    if (Array.isArray(data)) {
        return data.map(item => applyDataMinimization(item, context));
    }
    const minimized = { ...data };
    sensitiveFields.forEach(field => {
        if (minimized[field] && !isFieldNecessary(field, context.purpose)) {
            delete minimized[field];
        }
    });
    return minimized;
}
function isFieldNecessary(field, purpose) {
    // Determine if field is necessary for the given purpose
    const necessaryFields = {
        [DataProcessingPurpose.AUTHENTICATION]: ['email', 'password'],
        [DataProcessingPurpose.SERVICE_DELIVERY]: ['name', 'email', 'phone'],
        [DataProcessingPurpose.COMMUNICATION]: ['email', 'phone', 'name'],
        [DataProcessingPurpose.ANALYTICS]: ['id', 'usage_data'],
        [DataProcessingPurpose.LEGAL_COMPLIANCE]: ['all'],
        [DataProcessingPurpose.SECURITY]: ['ip_address', 'user_agent'],
        [DataProcessingPurpose.MARKETING]: ['email', 'name'],
        [DataProcessingPurpose.RESEARCH]: ['anonymized_data'],
    };
    const allowed = necessaryFields[purpose] || [];
    return allowed.includes('all') || allowed.includes(field);
}
// Placeholder functions (implement with your database)
async function logDataProcessing(log) {
    // Store in audit log table
    console.log('LGPD Audit Log:', log);
}
async function getUserPersonalData(userId) {
    // Fetch all personal data for user
    return {};
}
async function getProcessingActivities(userId) {
    // Get processing activities for user
    return [];
}
async function getDataRetentionInfo(userId) {
    // Get data retention information
    return {};
}
exports.default = lgpdMiddleware;
//# sourceMappingURL=lgpd.js.map