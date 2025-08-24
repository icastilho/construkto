import { FastifyInstance } from 'fastify';
export interface LGPDConfig {
    enableConsentTracking: boolean;
    enableDataMinimization: boolean;
    enablePurposeLimitation: boolean;
    enableRetentionLimits: boolean;
    auditLogRetention: number;
    anonymizationAfter: number;
}
export declare enum DataProcessingPurpose {
    AUTHENTICATION = "authentication",
    SERVICE_DELIVERY = "service_delivery",
    COMMUNICATION = "communication",
    ANALYTICS = "analytics",
    LEGAL_COMPLIANCE = "legal_compliance",
    SECURITY = "security",
    MARKETING = "marketing",
    RESEARCH = "research"
}
export declare enum LegalBasis {
    CONSENT = "consent",// Consentimento
    CONTRACT = "contract",// Execução de contrato
    LEGAL_OBLIGATION = "legal_obligation",// Cumprimento de obrigação legal
    VITAL_INTERESTS = "vital_interests",// Proteção da vida
    PUBLIC_INTEREST = "public_interest",// Interesse público
    LEGITIMATE_INTEREST = "legitimate_interest",// Interesse legítimo
    CREDIT_PROTECTION = "credit_protection",// Proteção ao crédito
    HEALTH_PROTECTION = "health_protection",// Proteção da saúde
    FRAUD_PREVENTION = "fraud_prevention"
}
export declare enum DataSensitivity {
    PUBLIC = "public",
    INTERNAL = "internal",
    CONFIDENTIAL = "confidential",
    SENSITIVE = "sensitive"
}
export declare enum DataSubjectRights {
    ACCESS = "access",// Acesso aos dados
    RECTIFICATION = "rectification",// Correção de dados
    DELETION = "deletion",// Eliminação dos dados
    PORTABILITY = "portability",// Portabilidade dos dados
    ANONYMIZATION = "anonymization",// Anonimização
    INFORMATION = "information",// Informações sobre o tratamento
    OPPOSITION = "opposition",// Oposição ao tratamento
    AUTOMATED_DECISION = "automated_decision"
}
export interface ConsentRecord {
    id: string;
    userId: string;
    purpose: DataProcessingPurpose;
    legalBasis: LegalBasis;
    consentGiven: boolean;
    consentDate: Date;
    consentMethod: 'explicit' | 'implicit' | 'opt_in' | 'opt_out';
    dataTypes: string[];
    retentionPeriod?: number;
    withdrawnDate?: Date;
    ipAddress: string;
    userAgent: string;
    version: string;
}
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
export declare function DataClassification(sensitivity: DataSensitivity, purposes: DataProcessingPurpose[], legalBasis: LegalBasis, retentionDays?: number): (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
export declare function lgpdMiddleware(fastify: FastifyInstance, config?: Partial<LGPDConfig>): Promise<void>;
export declare class ConsentManager {
    static recordConsent(consent: Omit<ConsentRecord, 'id'>): Promise<ConsentRecord>;
    static withdrawConsent(userId: string, purpose: DataProcessingPurpose): Promise<void>;
    static checkConsent(userId: string, purpose: DataProcessingPurpose): Promise<boolean>;
    static getConsentHistory(userId: string): Promise<ConsentRecord[]>;
}
export declare class DataSubjectRightsManager {
    static handleAccessRequest(userId: string): Promise<any>;
    static handleDeletionRequest(userId: string): Promise<void>;
    static handlePortabilityRequest(userId: string): Promise<any>;
    static handleRectificationRequest(userId: string, corrections: Record<string, any>): Promise<void>;
    private static logRightsExercise;
    private static canDeleteUserData;
    private static anonymizeUserData;
    private static exportUserData;
    private static updateUserData;
}
export default lgpdMiddleware;
//# sourceMappingURL=lgpd.d.ts.map