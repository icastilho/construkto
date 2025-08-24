"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogger = exports.RiskLevel = exports.SecurityEventType = void 0;
exports.auditMiddleware = auditMiddleware;
const crypto_1 = require("crypto");
const lgpd_1 = require("./lgpd");
// Security event types
var SecurityEventType;
(function (SecurityEventType) {
    // Authentication events
    SecurityEventType["LOGIN_SUCCESS"] = "login_success";
    SecurityEventType["LOGIN_FAILURE"] = "login_failure";
    SecurityEventType["LOGOUT"] = "logout";
    SecurityEventType["PASSWORD_CHANGE"] = "password_change";
    SecurityEventType["PASSWORD_RESET"] = "password_reset";
    SecurityEventType["ACCOUNT_LOCKED"] = "account_locked";
    SecurityEventType["ACCOUNT_UNLOCKED"] = "account_unlocked";
    // Authorization events
    SecurityEventType["ACCESS_GRANTED"] = "access_granted";
    SecurityEventType["ACCESS_DENIED"] = "access_denied";
    SecurityEventType["PRIVILEGE_ESCALATION"] = "privilege_escalation";
    SecurityEventType["UNAUTHORIZED_ACCESS_ATTEMPT"] = "unauthorized_access_attempt";
    // Data events
    SecurityEventType["DATA_ACCESS"] = "data_access";
    SecurityEventType["DATA_CREATION"] = "data_creation";
    SecurityEventType["DATA_MODIFICATION"] = "data_modification";
    SecurityEventType["DATA_DELETION"] = "data_deletion";
    SecurityEventType["DATA_EXPORT"] = "data_export";
    SecurityEventType["DATA_IMPORT"] = "data_import";
    SecurityEventType["SENSITIVE_DATA_ACCESS"] = "sensitive_data_access";
    // LGPD specific events
    SecurityEventType["CONSENT_GIVEN"] = "consent_given";
    SecurityEventType["CONSENT_WITHDRAWN"] = "consent_withdrawn";
    SecurityEventType["DATA_PORTABILITY_REQUEST"] = "data_portability_request";
    SecurityEventType["DATA_RECTIFICATION_REQUEST"] = "data_rectification_request";
    SecurityEventType["DATA_DELETION_REQUEST"] = "data_deletion_request";
    SecurityEventType["DATA_ACCESS_REQUEST"] = "data_access_request";
    // System events
    SecurityEventType["SYSTEM_STARTUP"] = "system_startup";
    SecurityEventType["SYSTEM_SHUTDOWN"] = "system_shutdown";
    SecurityEventType["CONFIGURATION_CHANGE"] = "configuration_change";
    SecurityEventType["BACKUP_CREATED"] = "backup_created";
    SecurityEventType["BACKUP_RESTORED"] = "backup_restored";
    // Security events
    SecurityEventType["RATE_LIMIT_EXCEEDED"] = "rate_limit_exceeded";
    SecurityEventType["SUSPICIOUS_ACTIVITY"] = "suspicious_activity";
    SecurityEventType["SECURITY_POLICY_VIOLATION"] = "security_policy_violation";
    SecurityEventType["VULNERABILITY_DETECTED"] = "vulnerability_detected";
    SecurityEventType["INTRUSION_DETECTED"] = "intrusion_detected";
    // File events
    SecurityEventType["FILE_UPLOAD"] = "file_upload";
    SecurityEventType["FILE_DOWNLOAD"] = "file_download";
    SecurityEventType["FILE_DELETION"] = "file_deletion";
    SecurityEventType["MALWARE_DETECTED"] = "malware_detected";
    // API events
    SecurityEventType["API_KEY_CREATED"] = "api_key_created";
    SecurityEventType["API_KEY_REVOKED"] = "api_key_revoked";
    SecurityEventType["API_RATE_LIMIT_EXCEEDED"] = "api_rate_limit_exceeded";
    SecurityEventType["WEBHOOK_TRIGGERED"] = "webhook_triggered";
    // Error events
    SecurityEventType["APPLICATION_ERROR"] = "application_error";
    SecurityEventType["DATABASE_ERROR"] = "database_error";
    SecurityEventType["EXTERNAL_SERVICE_ERROR"] = "external_service_error";
})(SecurityEventType || (exports.SecurityEventType = SecurityEventType = {}));
// Risk levels
var RiskLevel;
(function (RiskLevel) {
    RiskLevel["LOW"] = "low";
    RiskLevel["MEDIUM"] = "medium";
    RiskLevel["HIGH"] = "high";
    RiskLevel["CRITICAL"] = "critical";
})(RiskLevel || (exports.RiskLevel = RiskLevel = {}));
// Audit logger class
class AuditLogger {
    constructor(fastify, config) {
        this.fastify = fastify;
        this.config = config;
    }
    static getInstance(fastify, config) {
        if (!AuditLogger.instance) {
            if (!fastify || !config) {
                throw new Error('AuditLogger must be initialized with fastify instance and config');
            }
            AuditLogger.instance = new AuditLogger(fastify, config);
        }
        return AuditLogger.instance;
    }
    // Log security event
    async logEvent(entry) {
        const logEntry = {
            id: (0, crypto_1.randomUUID)(),
            timestamp: new Date(),
            ipAddress: 'unknown',
            userAgent: 'unknown',
            action: 'unknown',
            outcome: 'success',
            riskLevel: RiskLevel.LOW,
            eventType: SecurityEventType.DATA_ACCESS,
            ...entry,
        };
        try {
            // Store in database
            await this.storeAuditLog(logEntry);
            // Send to external monitoring if configured
            if (this.config.externalMonitoring) {
                await this.sendToExternalMonitoring(logEntry);
            }
            // Trigger alerts for high-risk events
            if (logEntry.riskLevel === RiskLevel.HIGH || logEntry.riskLevel === RiskLevel.CRITICAL) {
                await this.triggerSecurityAlert(logEntry);
            }
            // Log to application logger
            this.fastify.log.info({
                auditLog: true,
                eventType: logEntry.eventType,
                riskLevel: logEntry.riskLevel,
                userId: logEntry.userId,
                resource: logEntry.resource,
                outcome: logEntry.outcome,
            }, `Security Event: ${logEntry.eventType}`);
        }
        catch (error) {
            this.fastify.log.error({
                error: error.message,
                auditEntry: logEntry,
            }, 'Failed to log audit event');
        }
    }
    // Log authentication event
    async logAuthEvent(eventType, request, outcome, details) {
        const user = request.user;
        await this.logEvent({
            eventType,
            outcome,
            riskLevel: outcome === 'failure' ? RiskLevel.MEDIUM : RiskLevel.LOW,
            requestId: request.security?.requestId,
            userId: user?.id,
            userEmail: user?.email,
            ipAddress: request.security?.ipAddress || request.ip,
            userAgent: request.security?.userAgent || request.headers['user-agent'],
            action: `User ${eventType.replace('_', ' ')}`,
            resource: 'authentication',
            details,
        });
    }
    // Log data access event
    async logDataAccess(request, resource, dataTypes = [], sensitivityLevel = lgpd_1.DataSensitivity.INTERNAL) {
        const user = request.user;
        const lgpdContext = request.lgpd;
        await this.logEvent({
            eventType: sensitivityLevel === lgpd_1.DataSensitivity.SENSITIVE
                ? SecurityEventType.SENSITIVE_DATA_ACCESS
                : SecurityEventType.DATA_ACCESS,
            outcome: 'success',
            riskLevel: sensitivityLevel === lgpd_1.DataSensitivity.SENSITIVE
                ? RiskLevel.MEDIUM
                : RiskLevel.LOW,
            requestId: request.security?.requestId,
            userId: user?.id,
            userEmail: user?.email,
            ipAddress: request.security?.ipAddress || request.ip,
            userAgent: request.security?.userAgent || request.headers['user-agent'],
            action: `Access ${resource}`,
            resource,
            dataTypes,
            dataSensitivity: sensitivityLevel,
            dataProcessingPurpose: lgpdContext?.purpose,
            legalBasis: lgpdContext?.legalBasis,
        });
    }
    // Log LGPD data subject rights exercise
    async logDataSubjectRights(eventType, userId, userEmail, details) {
        await this.logEvent({
            eventType,
            outcome: 'success',
            riskLevel: RiskLevel.MEDIUM,
            userId,
            userEmail,
            ipAddress: details?.ipAddress || 'system',
            userAgent: details?.userAgent || 'system',
            action: `Data subject right: ${eventType.replace('_', ' ')}`,
            resource: 'personal_data',
            dataProcessingPurpose: lgpd_1.DataProcessingPurpose.LEGAL_COMPLIANCE,
            legalBasis: lgpd_1.LegalBasis.LEGAL_OBLIGATION,
            details,
        });
    }
    // Log security violation
    async logSecurityViolation(request, violationType, details) {
        await this.logEvent({
            eventType: SecurityEventType.SECURITY_POLICY_VIOLATION,
            outcome: 'failure',
            riskLevel: RiskLevel.HIGH,
            requestId: request.security?.requestId,
            ipAddress: request.security?.ipAddress || request.ip,
            userAgent: request.security?.userAgent || request.headers['user-agent'],
            action: `Security violation: ${violationType}`,
            resource: 'security_policy',
            details: {
                violationType,
                url: request.url,
                method: request.method,
                ...details,
            },
        });
    }
    // Log suspicious activity
    async logSuspiciousActivity(request, activityType, riskLevel = RiskLevel.MEDIUM, details) {
        await this.logEvent({
            eventType: SecurityEventType.SUSPICIOUS_ACTIVITY,
            outcome: 'success',
            riskLevel,
            requestId: request.security?.requestId,
            ipAddress: request.security?.ipAddress || request.ip,
            userAgent: request.security?.userAgent || request.headers['user-agent'],
            action: `Suspicious activity: ${activityType}`,
            resource: 'system',
            details: {
                activityType,
                url: request.url,
                method: request.method,
                ...details,
            },
        });
    }
    // Store audit log in database
    async storeAuditLog(entry) {
        // Implement database storage
        // This would typically use your database connection
        // Example: await db.auditLogs.insert(entry);
        // For now, log to console in development
        if (process.env.NODE_ENV === 'development') {
            console.log('Audit Log:', JSON.stringify(entry, null, 2));
        }
    }
    // Send to external monitoring service
    async sendToExternalMonitoring(entry) {
        if (!this.config.externalMonitoringUrl)
            return;
        try {
            // Send to external SIEM/monitoring service
            // Example: await fetch(this.config.externalMonitoringUrl, { ... });
        }
        catch (error) {
            this.fastify.log.error('Failed to send audit log to external monitoring:', error);
        }
    }
    // Trigger security alert
    async triggerSecurityAlert(entry) {
        // Implement security alerting
        // Could send emails, Slack notifications, etc.
        this.fastify.log.warn({
            securityAlert: true,
            auditEntry: entry,
        }, `SECURITY ALERT: ${entry.eventType} - ${entry.riskLevel} risk`);
    }
}
exports.AuditLogger = AuditLogger;
// Default audit configuration
const defaultAuditConfig = {
    enabled: true,
    logLevel: 'medium_and_above',
    retentionDays: 365,
    externalMonitoring: false,
    alertingEnabled: true,
    alertingThreshold: RiskLevel.HIGH,
};
// Audit middleware
async function auditMiddleware(fastify, config = {}) {
    const auditConfig = { ...defaultAuditConfig, ...config };
    if (!auditConfig.enabled) {
        return;
    }
    // Initialize audit logger
    const auditLogger = AuditLogger.getInstance(fastify, auditConfig);
    // Log all requests
    fastify.addHook('onResponse', async (request, reply) => {
        // Skip logging for health checks and static assets
        if (isExcludedFromAudit(request.url))
            return;
        const user = request.user;
        const startTime = request.startTime || Date.now();
        const responseTime = Date.now() - startTime;
        // Determine risk level based on various factors
        const riskLevel = determineRiskLevel(request, reply);
        // Only log based on configured log level
        if (!shouldLogEvent(riskLevel, auditConfig.logLevel))
            return;
        await auditLogger.logEvent({
            eventType: determineEventType(request, reply),
            outcome: reply.statusCode < 400 ? 'success' : 'failure',
            riskLevel,
            requestId: request.security?.requestId,
            userId: user?.id,
            userEmail: user?.email,
            ipAddress: request.security?.ipAddress || request.ip,
            userAgent: request.security?.userAgent || request.headers['user-agent'],
            action: `${request.method} ${request.url}`,
            resource: extractResourceFromUrl(request.url),
            responseTime,
            statusCode: reply.statusCode,
            details: {
                method: request.method,
                url: request.url,
                query: request.query,
                headers: sanitizeHeaders(request.headers),
            },
        });
    });
    // Export audit logger for use in other parts of the application
    fastify.decorate('auditLogger', auditLogger);
}
// Utility functions
function isExcludedFromAudit(url) {
    const excludedPaths = [
        '/health',
        '/api/v1/health',
        '/favicon.ico',
        '/robots.txt',
        '/static/',
    ];
    return excludedPaths.some(path => url.startsWith(path));
}
function determineRiskLevel(request, reply) {
    // Determine risk based on various factors
    // Authentication endpoints are medium risk
    if (request.url.includes('/auth/')) {
        return reply.statusCode >= 400 ? RiskLevel.MEDIUM : RiskLevel.LOW;
    }
    // Admin endpoints are high risk
    if (request.url.includes('/admin/')) {
        return RiskLevel.HIGH;
    }
    // Delete operations are medium risk
    if (request.method === 'DELETE') {
        return RiskLevel.MEDIUM;
    }
    // Error responses are medium risk
    if (reply.statusCode >= 400) {
        return reply.statusCode >= 500 ? RiskLevel.HIGH : RiskLevel.MEDIUM;
    }
    return RiskLevel.LOW;
}
function determineEventType(request, reply) {
    if (request.url.includes('/auth/login')) {
        return reply.statusCode < 400 ? SecurityEventType.LOGIN_SUCCESS : SecurityEventType.LOGIN_FAILURE;
    }
    if (request.url.includes('/auth/logout')) {
        return SecurityEventType.LOGOUT;
    }
    switch (request.method) {
        case 'POST':
            return SecurityEventType.DATA_CREATION;
        case 'PUT':
        case 'PATCH':
            return SecurityEventType.DATA_MODIFICATION;
        case 'DELETE':
            return SecurityEventType.DATA_DELETION;
        case 'GET':
        default:
            return SecurityEventType.DATA_ACCESS;
    }
}
function extractResourceFromUrl(url) {
    // Extract resource name from URL
    const parts = url.split('/').filter(part => part && part !== 'api' && part !== 'v1');
    return parts[0] || 'unknown';
}
function sanitizeHeaders(headers) {
    const sanitized = { ...headers };
    // Remove sensitive headers
    delete sanitized.authorization;
    delete sanitized.cookie;
    delete sanitized['x-api-key'];
    return sanitized;
}
function shouldLogEvent(riskLevel, logLevel) {
    switch (logLevel) {
        case 'all':
            return true;
        case 'medium_and_above':
            return riskLevel !== RiskLevel.LOW;
        case 'high_and_critical':
            return riskLevel === RiskLevel.HIGH || riskLevel === RiskLevel.CRITICAL;
        case 'critical_only':
            return riskLevel === RiskLevel.CRITICAL;
        default:
            return true;
    }
}
exports.default = auditMiddleware;
//# sourceMappingURL=auditLog.js.map