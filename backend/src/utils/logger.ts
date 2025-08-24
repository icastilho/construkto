import winston from 'winston';
import { environment } from '../config/environment';

// Custom log format
const customFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss.SSS'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf((info) => {
    const { timestamp, level, message, ...meta } = info;
    
    // Format the log entry
    const logEntry = {
      timestamp,
      level,
      message,
      service: 'construkto-backend',
      environment: environment.nodeEnv,
      ...meta
    };

    // Clean format for development
    if (environment.nodeEnv === 'development') {
      const metaString = Object.keys(meta).length ? 
        `\n${JSON.stringify(meta, null, 2)}` : '';
      return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaString}`;
    }

    return JSON.stringify(logEntry);
  })
);

// Console transport configuration
const consoleTransport = new winston.transports.Console({
  format: customFormat,
  level: environment.nodeEnv === 'development' ? 'debug' : 'info',
});

// File transport configuration for production
const fileTransports = environment.nodeEnv === 'production' ? [
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
    format: customFormat,
    maxsize: 5242880, // 5MB
    maxFiles: 5,
  }),
  new winston.transports.File({
    filename: 'logs/combined.log',
    format: customFormat,
    maxsize: 5242880, // 5MB
    maxFiles: 5,
  }),
] : [];

// Create logger instance
export const logger = winston.createLogger({
  level: environment.nodeEnv === 'development' ? 'debug' : 'info',
  format: customFormat,
  defaultMeta: {
    service: 'construkto-backend',
    environment: environment.nodeEnv,
  },
  transports: [
    consoleTransport,
    ...fileTransports,
  ],
  // Don't exit on handled exceptions
  exitOnError: false,
});

// Handle uncaught exceptions and unhandled rejections
if (environment.nodeEnv === 'production') {
  logger.exceptions.handle(
    new winston.transports.File({ 
      filename: 'logs/exceptions.log',
      maxsize: 5242880,
      maxFiles: 3,
    })
  );

  logger.rejections.handle(
    new winston.transports.File({ 
      filename: 'logs/rejections.log',
      maxsize: 5242880,
      maxFiles: 3,
    })
  );
}

// Logger utility functions
export const loggerUtils = {
  // HTTP request logging
  logRequest: (req: any, res: any, responseTime: number) => {
    const logData = {
      method: req.method,
      url: req.url,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      statusCode: res.statusCode,
      responseTime,
      userId: req.user?.id,
    };

    if (res.statusCode >= 400) {
      logger.warn('HTTP Request Error', logData);
    } else {
      logger.info('HTTP Request', logData);
    }
  },

  // Database query logging
  logQuery: (query: string, params: any[], duration: number, error?: any) => {
    const logData = {
      query: query.substring(0, 100) + '...',
      paramCount: params?.length || 0,
      duration,
    };

    if (error) {
      logger.error('Database Query Error', { ...logData, error: error.message });
    } else {
      logger.debug('Database Query', logData);
    }
  },

  // OCR processing logging
  logOCR: (filename: string, confidence: number, duration: number, error?: any) => {
    const logData = {
      filename,
      confidence,
      duration,
      operation: 'OCR_PROCESSING',
    };

    if (error) {
      logger.error('OCR Processing Error', { ...logData, error: error.message });
    } else if (confidence < 0.7) {
      logger.warn('OCR Low Confidence', logData);
    } else {
      logger.info('OCR Processing Success', logData);
    }
  },

  // Background job logging
  logJob: (jobName: string, jobId: string, duration: number, error?: any) => {
    const logData = {
      jobName,
      jobId,
      duration,
      operation: 'BACKGROUND_JOB',
    };

    if (error) {
      logger.error('Background Job Error', { ...logData, error: error.message });
    } else {
      logger.info('Background Job Success', logData);
    }
  },

  // User action logging
  logUserAction: (userId: string, action: string, resource?: string, metadata?: any) => {
    logger.info('User Action', {
      userId,
      action,
      resource,
      metadata,
      operation: 'USER_ACTION',
    });
  },

  // Security event logging
  logSecurityEvent: (event: string, userId?: string, ip?: string, metadata?: any) => {
    logger.warn('Security Event', {
      event,
      userId,
      ip,
      metadata,
      operation: 'SECURITY',
    });
  },

  // Performance monitoring
  logPerformance: (operation: string, duration: number, metadata?: any) => {
    const logData = {
      operation,
      duration,
      ...metadata,
    };

    if (duration > 5000) { // Warn if operation takes longer than 5 seconds
      logger.warn('Slow Operation', logData);
    } else {
      logger.debug('Performance', logData);
    }
  },
};

// Create child loggers for different modules
export const createModuleLogger = (module: string) => {
  return logger.child({ module });
};

// Export specific loggers for common modules
export const authLogger = createModuleLogger('auth');
export const dbLogger = createModuleLogger('database');
export const ocrLogger = createModuleLogger('ocr');
export const emailLogger = createModuleLogger('email');
export const reportLogger = createModuleLogger('reports');
export const storageLogger = createModuleLogger('storage');

export default logger;