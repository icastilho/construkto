import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { randomUUID } from 'crypto';
import { DataProcessingPurpose, LegalBasis, DataSensitivity } from './lgpd';

// Security event types
export enum SecurityEventType {
  // Authentication events
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILURE = 'login_failure',
  LOGOUT = 'logout',
  PASSWORD_CHANGE = 'password_change',
  PASSWORD_RESET = 'password_reset',
  ACCOUNT_LOCKED = 'account_locked',
  ACCOUNT_UNLOCKED = 'account_unlocked',
  
  // Authorization events
  ACCESS_GRANTED = 'access_granted',
  ACCESS_DENIED = 'access_denied',
  PRIVILEGE_ESCALATION = 'privilege_escalation',
  UNAUTHORIZED_ACCESS_ATTEMPT = 'unauthorized_access_attempt',
  
  // Data events
  DATA_ACCESS = 'data_access',
  DATA_CREATION = 'data_creation',
  DATA_MODIFICATION = 'data_modification',
  DATA_DELETION = 'data_deletion',
  DATA_EXPORT = 'data_export',
  DATA_IMPORT = 'data_import',
  SENSITIVE_DATA_ACCESS = 'sensitive_data_access',
  
  // LGPD specific events
  CONSENT_GIVEN = 'consent_given',
  CONSENT_WITHDRAWN = 'consent_withdrawn',
  DATA_PORTABILITY_REQUEST = 'data_portability_request',
  DATA_RECTIFICATION_REQUEST = 'data_rectification_request',
  DATA_DELETION_REQUEST = 'data_deletion_request',
  DATA_ACCESS_REQUEST = 'data_access_request',
  
  // System events
  SYSTEM_STARTUP = 'system_startup',
  SYSTEM_SHUTDOWN = 'system_shutdown',
  CONFIGURATION_CHANGE = 'configuration_change',
  BACKUP_CREATED = 'backup_created',
  BACKUP_RESTORED = 'backup_restored',
  
  // Security events
  RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  SECURITY_POLICY_VIOLATION = 'security_policy_violation',
  VULNERABILITY_DETECTED = 'vulnerability_detected',
  INTRUSION_DETECTED = 'intrusion_detected',
  
  // File events
  FILE_UPLOAD = 'file_upload',
  FILE_DOWNLOAD = 'file_download',
  FILE_DELETION = 'file_deletion',
  MALWARE_DETECTED = 'malware_detected',
  
  // API events
  API_KEY_CREATED = 'api_key_created',
  API_KEY_REVOKED = 'api_key_revoked',
  API_RATE_LIMIT_EXCEEDED = 'api_rate_limit_exceeded',
  WEBHOOK_TRIGGERED = 'webhook_triggered',
  
  // Error events
  APPLICATION_ERROR = 'application_error',
  DATABASE_ERROR = 'database_error',
  EXTERNAL_SERVICE_ERROR = 'external_service_error',
}

// Risk levels
export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

// Audit log entry structure
export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  eventType: SecurityEventType;
  riskLevel: RiskLevel;
  
  // Request context
  requestId?: string;
  sessionId?: string;
  userId?: string;
  userEmail?: string;
  ipAddress: string;
  userAgent: string;
  
  // Event details
  resource?: string; // What resource was accessed/modified
  action: string; // What action was performed
  outcome: 'success' | 'failure' | 'error';
  
  // Additional context
  details?: Record<string, any>;
  metadata?: Record<string, any>;
  
  // LGPD context
  dataProcessingPurpose?: DataProcessingPurpose;
  legalBasis?: LegalBasis;
  dataSensitivity?: DataSensitivity;
  dataTypes?: string[];
  
  // Error information
  errorCode?: string;
  errorMessage?: string;
  stackTrace?: string;
  
  // Geographic context
  country?: string;
  region?: string;
  city?: string;
  
  // Performance context
  responseTime?: number;
  statusCode?: number;
}

// Audit logger class
export class AuditLogger {
  private static instance: AuditLogger;
  private fastify: FastifyInstance;
  private config: AuditConfig;

  constructor(fastify: FastifyInstance, config: AuditConfig) {
    this.fastify = fastify;
    this.config = config;
  }

  static getInstance(fastify?: FastifyInstance, config?: AuditConfig): AuditLogger {
    if (!AuditLogger.instance) {
      if (!fastify || !config) {
        throw new Error('AuditLogger must be initialized with fastify instance and config');
      }
      AuditLogger.instance = new AuditLogger(fastify, config);
    }
    return AuditLogger.instance;
  }

  // Log security event
  async logEvent(entry: Partial<AuditLogEntry>): Promise<void> {
    const logEntry: AuditLogEntry = {
      id: randomUUID(),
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
      
    } catch (error) {
      this.fastify.log.error({
        error: error.message,
        auditEntry: logEntry,
      }, 'Failed to log audit event');
    }
  }

  // Log authentication event
  async logAuthEvent(
    eventType: SecurityEventType,
    request: FastifyRequest,
    outcome: 'success' | 'failure',
    details?: Record<string, any>
  ): Promise<void> {
    const user = (request as any).user;
    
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
  async logDataAccess(
    request: FastifyRequest,
    resource: string,
    dataTypes: string[] = [],
    sensitivityLevel: DataSensitivity = DataSensitivity.INTERNAL
  ): Promise<void> {
    const user = (request as any).user;
    const lgpdContext = (request as any).lgpd;
    
    await this.logEvent({
      eventType: sensitivityLevel === DataSensitivity.SENSITIVE 
        ? SecurityEventType.SENSITIVE_DATA_ACCESS 
        : SecurityEventType.DATA_ACCESS,
      outcome: 'success',
      riskLevel: sensitivityLevel === DataSensitivity.SENSITIVE 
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
  async logDataSubjectRights(
    eventType: SecurityEventType,
    userId: string,
    userEmail: string,
    details?: Record<string, any>
  ): Promise<void> {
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
      dataProcessingPurpose: DataProcessingPurpose.LEGAL_COMPLIANCE,
      legalBasis: LegalBasis.LEGAL_OBLIGATION,
      details,
    });
  }

  // Log security violation
  async logSecurityViolation(
    request: FastifyRequest,
    violationType: string,
    details?: Record<string, any>
  ): Promise<void> {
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
  async logSuspiciousActivity(
    request: FastifyRequest,
    activityType: string,
    riskLevel: RiskLevel = RiskLevel.MEDIUM,
    details?: Record<string, any>
  ): Promise<void> {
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
  private async storeAuditLog(entry: AuditLogEntry): Promise<void> {
    // Implement database storage
    // This would typically use your database connection
    // Example: await db.auditLogs.insert(entry);
    
    // For now, log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Audit Log:', JSON.stringify(entry, null, 2));
    }
  }

  // Send to external monitoring service
  private async sendToExternalMonitoring(entry: AuditLogEntry): Promise<void> {
    if (!this.config.externalMonitoringUrl) return;
    
    try {
      // Send to external SIEM/monitoring service
      // Example: await fetch(this.config.externalMonitoringUrl, { ... });
    } catch (error) {
      this.fastify.log.error('Failed to send audit log to external monitoring:', error);
    }
  }

  // Trigger security alert
  private async triggerSecurityAlert(entry: AuditLogEntry): Promise<void> {
    // Implement security alerting
    // Could send emails, Slack notifications, etc.
    this.fastify.log.warn({
      securityAlert: true,
      auditEntry: entry,
    }, `SECURITY ALERT: ${entry.eventType} - ${entry.riskLevel} risk`);
  }
}

// Audit configuration
export interface AuditConfig {
  enabled: boolean;
  logLevel: 'all' | 'medium_and_above' | 'high_and_critical' | 'critical_only';
  retentionDays: number;
  externalMonitoring: boolean;
  externalMonitoringUrl?: string;
  alertingEnabled: boolean;
  alertingThreshold: RiskLevel;
}

// Default audit configuration
const defaultAuditConfig: AuditConfig = {
  enabled: true,
  logLevel: 'medium_and_above',
  retentionDays: 365,
  externalMonitoring: false,
  alertingEnabled: true,
  alertingThreshold: RiskLevel.HIGH,
};

// Audit middleware
export async function auditMiddleware(
  fastify: FastifyInstance,
  config: Partial<AuditConfig> = {}
) {
  const auditConfig = { ...defaultAuditConfig, ...config };
  
  if (!auditConfig.enabled) {
    return;
  }

  // Initialize audit logger
  const auditLogger = AuditLogger.getInstance(fastify, auditConfig);

  // Log all requests
  fastify.addHook('onResponse', async (request: FastifyRequest, reply: FastifyReply) => {
    // Skip logging for health checks and static assets
    if (isExcludedFromAudit(request.url)) return;

    const user = (request as any).user;
    const startTime = (request as any).startTime || Date.now();
    const responseTime = Date.now() - startTime;

    // Determine risk level based on various factors
    const riskLevel = determineRiskLevel(request, reply);
    
    // Only log based on configured log level
    if (!shouldLogEvent(riskLevel, auditConfig.logLevel)) return;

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
function isExcludedFromAudit(url: string): boolean {
  const excludedPaths = [
    '/health',
    '/api/v1/health',
    '/favicon.ico',
    '/robots.txt',
    '/static/',
  ];
  
  return excludedPaths.some(path => url.startsWith(path));
}

function determineRiskLevel(request: FastifyRequest, reply: FastifyReply): RiskLevel {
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

function determineEventType(request: FastifyRequest, reply: FastifyReply): SecurityEventType {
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

function extractResourceFromUrl(url: string): string {
  // Extract resource name from URL
  const parts = url.split('/').filter(part => part && part !== 'api' && part !== 'v1');
  return parts[0] || 'unknown';
}

function sanitizeHeaders(headers: Record<string, any>): Record<string, any> {
  const sanitized = { ...headers };
  
  // Remove sensitive headers
  delete sanitized.authorization;
  delete sanitized.cookie;
  delete sanitized['x-api-key'];
  
  return sanitized;
}

function shouldLogEvent(riskLevel: RiskLevel, logLevel: string): boolean {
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

export default auditMiddleware;