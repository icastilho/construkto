import { FastifyInstance, FastifyRequest } from 'fastify';
import { DataProcessingPurpose, LegalBasis, DataSensitivity } from './lgpd';
export declare enum SecurityEventType {
    LOGIN_SUCCESS = "login_success",
    LOGIN_FAILURE = "login_failure",
    LOGOUT = "logout",
    PASSWORD_CHANGE = "password_change",
    PASSWORD_RESET = "password_reset",
    ACCOUNT_LOCKED = "account_locked",
    ACCOUNT_UNLOCKED = "account_unlocked",
    ACCESS_GRANTED = "access_granted",
    ACCESS_DENIED = "access_denied",
    PRIVILEGE_ESCALATION = "privilege_escalation",
    UNAUTHORIZED_ACCESS_ATTEMPT = "unauthorized_access_attempt",
    DATA_ACCESS = "data_access",
    DATA_CREATION = "data_creation",
    DATA_MODIFICATION = "data_modification",
    DATA_DELETION = "data_deletion",
    DATA_EXPORT = "data_export",
    DATA_IMPORT = "data_import",
    SENSITIVE_DATA_ACCESS = "sensitive_data_access",
    CONSENT_GIVEN = "consent_given",
    CONSENT_WITHDRAWN = "consent_withdrawn",
    DATA_PORTABILITY_REQUEST = "data_portability_request",
    DATA_RECTIFICATION_REQUEST = "data_rectification_request",
    DATA_DELETION_REQUEST = "data_deletion_request",
    DATA_ACCESS_REQUEST = "data_access_request",
    SYSTEM_STARTUP = "system_startup",
    SYSTEM_SHUTDOWN = "system_shutdown",
    CONFIGURATION_CHANGE = "configuration_change",
    BACKUP_CREATED = "backup_created",
    BACKUP_RESTORED = "backup_restored",
    RATE_LIMIT_EXCEEDED = "rate_limit_exceeded",
    SUSPICIOUS_ACTIVITY = "suspicious_activity",
    SECURITY_POLICY_VIOLATION = "security_policy_violation",
    VULNERABILITY_DETECTED = "vulnerability_detected",
    INTRUSION_DETECTED = "intrusion_detected",
    FILE_UPLOAD = "file_upload",
    FILE_DOWNLOAD = "file_download",
    FILE_DELETION = "file_deletion",
    MALWARE_DETECTED = "malware_detected",
    API_KEY_CREATED = "api_key_created",
    API_KEY_REVOKED = "api_key_revoked",
    API_RATE_LIMIT_EXCEEDED = "api_rate_limit_exceeded",
    WEBHOOK_TRIGGERED = "webhook_triggered",
    APPLICATION_ERROR = "application_error",
    DATABASE_ERROR = "database_error",
    EXTERNAL_SERVICE_ERROR = "external_service_error"
}
export declare enum RiskLevel {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    CRITICAL = "critical"
}
export interface AuditLogEntry {
    id: string;
    timestamp: Date;
    eventType: SecurityEventType;
    riskLevel: RiskLevel;
    requestId?: string;
    sessionId?: string;
    userId?: string;
    userEmail?: string;
    ipAddress: string;
    userAgent: string;
    resource?: string;
    action: string;
    outcome: 'success' | 'failure' | 'error';
    details?: Record<string, any>;
    metadata?: Record<string, any>;
    dataProcessingPurpose?: DataProcessingPurpose;
    legalBasis?: LegalBasis;
    dataSensitivity?: DataSensitivity;
    dataTypes?: string[];
    errorCode?: string;
    errorMessage?: string;
    stackTrace?: string;
    country?: string;
    region?: string;
    city?: string;
    responseTime?: number;
    statusCode?: number;
}
export declare class AuditLogger {
    private static instance;
    private fastify;
    private config;
    constructor(fastify: FastifyInstance, config: AuditConfig);
    static getInstance(fastify?: FastifyInstance, config?: AuditConfig): AuditLogger;
    logEvent(entry: Partial<AuditLogEntry>): Promise<void>;
    logAuthEvent(eventType: SecurityEventType, request: FastifyRequest, outcome: 'success' | 'failure', details?: Record<string, any>): Promise<void>;
    logDataAccess(request: FastifyRequest, resource: string, dataTypes?: string[], sensitivityLevel?: DataSensitivity): Promise<void>;
    logDataSubjectRights(eventType: SecurityEventType, userId: string, userEmail: string, details?: Record<string, any>): Promise<void>;
    logSecurityViolation(request: FastifyRequest, violationType: string, details?: Record<string, any>): Promise<void>;
    logSuspiciousActivity(request: FastifyRequest, activityType: string, riskLevel?: RiskLevel, details?: Record<string, any>): Promise<void>;
    private storeAuditLog;
    private sendToExternalMonitoring;
    private triggerSecurityAlert;
}
export interface AuditConfig {
    enabled: boolean;
    logLevel: 'all' | 'medium_and_above' | 'high_and_critical' | 'critical_only';
    retentionDays: number;
    externalMonitoring: boolean;
    externalMonitoringUrl?: string;
    alertingEnabled: boolean;
    alertingThreshold: RiskLevel;
}
export declare function auditMiddleware(fastify: FastifyInstance, config?: Partial<AuditConfig>): Promise<void>;
export default auditMiddleware;
//# sourceMappingURL=auditLog.d.ts.map