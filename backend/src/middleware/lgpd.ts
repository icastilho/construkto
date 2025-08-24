import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { randomUUID } from 'crypto';

// LGPD (Lei Geral de Proteção de Dados) Compliance Middleware
// Brazilian data protection law compliance

export interface LGPDConfig {
  enableConsentTracking: boolean;
  enableDataMinimization: boolean;
  enablePurposeLimitation: boolean;
  enableRetentionLimits: boolean;
  auditLogRetention: number; // days
  anonymizationAfter: number; // days
}

// Default LGPD configuration
const defaultLGPDConfig: LGPDConfig = {
  enableConsentTracking: true,
  enableDataMinimization: true,
  enablePurposeLimitation: true,
  enableRetentionLimits: true,
  auditLogRetention: 365, // 1 year
  anonymizationAfter: 1095, // 3 years
};

// Data processing purposes according to LGPD
export enum DataProcessingPurpose {
  AUTHENTICATION = 'authentication',
  SERVICE_DELIVERY = 'service_delivery',
  COMMUNICATION = 'communication',
  ANALYTICS = 'analytics',
  LEGAL_COMPLIANCE = 'legal_compliance',
  SECURITY = 'security',
  MARKETING = 'marketing',
  RESEARCH = 'research',
}

// Legal basis for data processing (LGPD Article 7)
export enum LegalBasis {
  CONSENT = 'consent', // Consentimento
  CONTRACT = 'contract', // Execução de contrato
  LEGAL_OBLIGATION = 'legal_obligation', // Cumprimento de obrigação legal
  VITAL_INTERESTS = 'vital_interests', // Proteção da vida
  PUBLIC_INTEREST = 'public_interest', // Interesse público
  LEGITIMATE_INTEREST = 'legitimate_interest', // Interesse legítimo
  CREDIT_PROTECTION = 'credit_protection', // Proteção ao crédito
  HEALTH_PROTECTION = 'health_protection', // Proteção da saúde
  FRAUD_PREVENTION = 'fraud_prevention', // Prevenção à fraude
}

// Data sensitivity levels
export enum DataSensitivity {
  PUBLIC = 'public',
  INTERNAL = 'internal',
  CONFIDENTIAL = 'confidential',
  SENSITIVE = 'sensitive', // Dados sensíveis (LGPD Article 5, II)
}

// Data subject rights (LGPD Chapter III)
export enum DataSubjectRights {
  ACCESS = 'access', // Acesso aos dados
  RECTIFICATION = 'rectification', // Correção de dados
  DELETION = 'deletion', // Eliminação dos dados
  PORTABILITY = 'portability', // Portabilidade dos dados
  ANONYMIZATION = 'anonymization', // Anonimização
  INFORMATION = 'information', // Informações sobre o tratamento
  OPPOSITION = 'opposition', // Oposição ao tratamento
  AUTOMATED_DECISION = 'automated_decision', // Revisão de decisões automatizadas
}

// Consent record structure
export interface ConsentRecord {
  id: string;
  userId: string;
  purpose: DataProcessingPurpose;
  legalBasis: LegalBasis;
  consentGiven: boolean;
  consentDate: Date;
  consentMethod: 'explicit' | 'implicit' | 'opt_in' | 'opt_out';
  dataTypes: string[];
  retentionPeriod?: number; // days
  withdrawnDate?: Date;
  ipAddress: string;
  userAgent: string;
  version: string; // Privacy policy version
}

// Data processing audit log
export interface DataProcessingLog {
  id: string;
  userId?: string;
  operation: 'create' | 'read' | 'update' | 'delete' | 'export' | 'anonymize';
  dataType: string;
  purpose: DataProcessingPurpose;
  legalBasis: LegalBasis;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  requestId: string;
  sensitivityLevel: DataSensitivity;
  retentionDate?: Date;
}

// Data classification decorator
export function DataClassification(
  sensitivity: DataSensitivity,
  purposes: DataProcessingPurpose[],
  legalBasis: LegalBasis,
  retentionDays?: number
) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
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
export async function lgpdMiddleware(
  fastify: FastifyInstance,
  config: Partial<LGPDConfig> = {}
) {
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
    fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
      // Skip logging for health checks and static assets
      if (isExcludedPath(request.url)) return;

      // Determine data processing context
      const context = determineProcessingContext(request);
      
      // Add to request context
      (request as any).lgpd = {
        ...context,
        requestId: request.security?.requestId || randomUUID(),
        timestamp: new Date(),
      };
    });
  }

  // Data processing audit logging
  fastify.addHook('onResponse', async (request: FastifyRequest, reply: FastifyReply) => {
    const lgpdContext = (request as any).lgpd;
    
    if (lgpdContext?.logProcessing && !isExcludedPath(request.url)) {
      await logDataProcessing({
        id: randomUUID(),
        userId: (request as any).user?.id,
        operation: mapMethodToOperation(request.method),
        dataType: lgpdContext.dataTypes.join(',') || 'general',
        purpose: lgpdContext.purpose || DataProcessingPurpose.SERVICE_DELIVERY,
        legalBasis: lgpdContext.legalBasis || LegalBasis.LEGITIMATE_INTEREST,
        timestamp: new Date(),
        ipAddress: request.security?.ipAddress || request.ip,
        userAgent: request.security?.userAgent || 'unknown',
        requestId: request.security?.requestId || randomUUID(),
        sensitivityLevel: DataSensitivity.INTERNAL,
      });
    }
  });

  // Data minimization hook
  if (lgpdConfig.enableDataMinimization) {
    fastify.addHook('onSend', async (request: FastifyRequest, reply: FastifyReply, payload) => {
      // Apply data minimization to response
      if (reply.statusCode >= 200 && reply.statusCode < 300) {
        return minimizeResponseData(payload, (request as any).lgpd);
      }
      return payload;
    });
  }
}

// Consent management functions
export class ConsentManager {
  static async recordConsent(consent: Omit<ConsentRecord, 'id'>): Promise<ConsentRecord> {
    const consentRecord: ConsentRecord = {
      id: randomUUID(),
      ...consent,
    };
    
    // Store consent record (implement with your database)
    // await saveConsentRecord(consentRecord);
    
    return consentRecord;
  }
  
  static async withdrawConsent(userId: string, purpose: DataProcessingPurpose): Promise<void> {
    // Update consent record with withdrawal date
    // await updateConsentRecord(userId, purpose, { withdrawnDate: new Date() });
  }
  
  static async checkConsent(
    userId: string, 
    purpose: DataProcessingPurpose
  ): Promise<boolean> {
    // Check if user has given valid consent for the purpose
    // const consent = await getConsentRecord(userId, purpose);
    // return consent?.consentGiven && !consent.withdrawnDate;
    return true; // Placeholder
  }
  
  static async getConsentHistory(userId: string): Promise<ConsentRecord[]> {
    // Get all consent records for user
    // return await getConsentRecords(userId);
    return []; // Placeholder
  }
}

// Data subject rights implementation
export class DataSubjectRightsManager {
  static async handleAccessRequest(userId: string): Promise<any> {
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
  
  static async handleDeletionRequest(userId: string): Promise<void> {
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
  
  static async handlePortabilityRequest(userId: string): Promise<any> {
    // Export user data in structured format
    const exportData = await this.exportUserData(userId);
    
    // Log the portability request
    await this.logRightsExercise(userId, DataSubjectRights.PORTABILITY);
    
    return exportData;
  }
  
  static async handleRectificationRequest(
    userId: string, 
    corrections: Record<string, any>
  ): Promise<void> {
    // Update user data with corrections
    await this.updateUserData(userId, corrections);
    
    // Log the rectification request
    await this.logRightsExercise(userId, DataSubjectRights.RECTIFICATION);
  }
  
  private static async logRightsExercise(
    userId: string, 
    right: DataSubjectRights
  ): Promise<void> {
    // Log data subject rights exercise for audit
    const log = {
      id: randomUUID(),
      userId,
      right,
      timestamp: new Date(),
      processed: true,
    };
    
    // Save to audit log
    // await saveRightsExerciseLog(log);
  }
  
  private static async canDeleteUserData(userId: string): Promise<{
    allowed: boolean;
    reason?: string;
  }> {
    // Check legal obligations, active contracts, etc.
    // This is business logic specific to your application
    return { allowed: true };
  }
  
  private static async anonymizeUserData(userId: string): Promise<void> {
    // Implement data anonymization logic
    // Replace identifying information while preserving statistical value
  }
  
  private static async exportUserData(userId: string): Promise<any> {
    // Export user data in machine-readable format
    return {};
  }
  
  private static async updateUserData(
    userId: string, 
    corrections: Record<string, any>
  ): Promise<void> {
    // Update user data with corrections
  }
}

// Utility functions
function isExcludedPath(url: string): boolean {
  const excludedPaths = [
    '/health',
    '/api/v1/health',
    '/favicon.ico',
    '/robots.txt',
    '/static/',
  ];
  
  return excludedPaths.some(path => url.startsWith(path));
}

function determineProcessingContext(request: FastifyRequest): any {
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

function mapMethodToOperation(method: string): 'create' | 'read' | 'update' | 'delete' | 'export' | 'anonymize' {
  switch (method.toUpperCase()) {
    case 'POST': return 'create';
    case 'GET': return 'read';
    case 'PUT':
    case 'PATCH': return 'update';
    case 'DELETE': return 'delete';
    default: return 'read';
  }
}

function minimizeResponseData(payload: any, lgpdContext: any): any {
  // Implement data minimization logic
  // Remove unnecessary fields based on purpose and legal basis
  if (typeof payload === 'string') {
    try {
      const data = JSON.parse(payload);
      const minimized = applyDataMinimization(data, lgpdContext);
      return JSON.stringify(minimized);
    } catch {
      return payload;
    }
  }
  
  return applyDataMinimization(payload, lgpdContext);
}

function applyDataMinimization(data: any, context: any): any {
  // Apply principle of data minimization
  // Only return data necessary for the stated purpose
  
  if (!data || typeof data !== 'object') return data;
  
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

function isFieldNecessary(field: string, purpose: DataProcessingPurpose): boolean {
  // Determine if field is necessary for the given purpose
  const necessaryFields: Record<DataProcessingPurpose, string[]> = {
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
async function logDataProcessing(log: DataProcessingLog): Promise<void> {
  // Store in audit log table
  console.log('LGPD Audit Log:', log);
}

async function getUserPersonalData(userId: string): Promise<any> {
  // Fetch all personal data for user
  return {};
}

async function getProcessingActivities(userId: string): Promise<any> {
  // Get processing activities for user
  return [];
}

async function getDataRetentionInfo(userId: string): Promise<any> {
  // Get data retention information
  return {};
}

export default lgpdMiddleware;