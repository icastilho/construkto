import winston from 'winston';
export declare const logger: winston.Logger;
export declare const loggerUtils: {
    logRequest: (req: any, res: any, responseTime: number) => void;
    logQuery: (query: string, params: any[], duration: number, error?: any) => void;
    logOCR: (filename: string, confidence: number, duration: number, error?: any) => void;
    logJob: (jobName: string, jobId: string, duration: number, error?: any) => void;
    logUserAction: (userId: string, action: string, resource?: string, metadata?: any) => void;
    logSecurityEvent: (event: string, userId?: string, ip?: string, metadata?: any) => void;
    logPerformance: (operation: string, duration: number, metadata?: any) => void;
};
export declare const createModuleLogger: (module: string) => winston.Logger;
export declare const authLogger: winston.Logger;
export declare const dbLogger: winston.Logger;
export declare const ocrLogger: winston.Logger;
export declare const emailLogger: winston.Logger;
export declare const reportLogger: winston.Logger;
export declare const storageLogger: winston.Logger;
export default logger;
//# sourceMappingURL=logger.d.ts.map