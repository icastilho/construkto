"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageLogger = exports.reportLogger = exports.emailLogger = exports.ocrLogger = exports.dbLogger = exports.authLogger = exports.createModuleLogger = exports.loggerUtils = exports.logger = void 0;
const winston_1 = __importDefault(require("winston"));
const environment_1 = require("../config/environment");
// Custom log format
const customFormat = winston_1.default.format.combine(winston_1.default.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss.SSS'
}), winston_1.default.format.errors({ stack: true }), winston_1.default.format.json(), winston_1.default.format.printf((info) => {
    const { timestamp, level, message, ...meta } = info;
    // Format the log entry
    const logEntry = {
        timestamp,
        level,
        message,
        service: 'construkto-backend',
        environment: environment_1.environment.nodeEnv,
        ...meta
    };
    // Clean format for development
    if (environment_1.environment.nodeEnv === 'development') {
        const metaString = Object.keys(meta).length ?
            `\n${JSON.stringify(meta, null, 2)}` : '';
        return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaString}`;
    }
    return JSON.stringify(logEntry);
}));
// Console transport configuration
const consoleTransport = new winston_1.default.transports.Console({
    format: customFormat,
    level: environment_1.environment.nodeEnv === 'development' ? 'debug' : 'info',
});
// File transport configuration for production
const fileTransports = environment_1.environment.nodeEnv === 'production' ? [
    new winston_1.default.transports.File({
        filename: 'logs/error.log',
        level: 'error',
        format: customFormat,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    }),
    new winston_1.default.transports.File({
        filename: 'logs/combined.log',
        format: customFormat,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    }),
] : [];
// Create logger instance
exports.logger = winston_1.default.createLogger({
    level: environment_1.environment.nodeEnv === 'development' ? 'debug' : 'info',
    format: customFormat,
    defaultMeta: {
        service: 'construkto-backend',
        environment: environment_1.environment.nodeEnv,
    },
    transports: [
        consoleTransport,
        ...fileTransports,
    ],
    // Don't exit on handled exceptions
    exitOnError: false,
});
// Handle uncaught exceptions and unhandled rejections
if (environment_1.environment.nodeEnv === 'production') {
    exports.logger.exceptions.handle(new winston_1.default.transports.File({
        filename: 'logs/exceptions.log',
        maxsize: 5242880,
        maxFiles: 3,
    }));
    exports.logger.rejections.handle(new winston_1.default.transports.File({
        filename: 'logs/rejections.log',
        maxsize: 5242880,
        maxFiles: 3,
    }));
}
// Logger utility functions
exports.loggerUtils = {
    // HTTP request logging
    logRequest: (req, res, responseTime) => {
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
            exports.logger.warn('HTTP Request Error', logData);
        }
        else {
            exports.logger.info('HTTP Request', logData);
        }
    },
    // Database query logging
    logQuery: (query, params, duration, error) => {
        const logData = {
            query: query.substring(0, 100) + '...',
            paramCount: params?.length || 0,
            duration,
        };
        if (error) {
            exports.logger.error('Database Query Error', { ...logData, error: error.message });
        }
        else {
            exports.logger.debug('Database Query', logData);
        }
    },
    // OCR processing logging
    logOCR: (filename, confidence, duration, error) => {
        const logData = {
            filename,
            confidence,
            duration,
            operation: 'OCR_PROCESSING',
        };
        if (error) {
            exports.logger.error('OCR Processing Error', { ...logData, error: error.message });
        }
        else if (confidence < 0.7) {
            exports.logger.warn('OCR Low Confidence', logData);
        }
        else {
            exports.logger.info('OCR Processing Success', logData);
        }
    },
    // Background job logging
    logJob: (jobName, jobId, duration, error) => {
        const logData = {
            jobName,
            jobId,
            duration,
            operation: 'BACKGROUND_JOB',
        };
        if (error) {
            exports.logger.error('Background Job Error', { ...logData, error: error.message });
        }
        else {
            exports.logger.info('Background Job Success', logData);
        }
    },
    // User action logging
    logUserAction: (userId, action, resource, metadata) => {
        exports.logger.info('User Action', {
            userId,
            action,
            resource,
            metadata,
            operation: 'USER_ACTION',
        });
    },
    // Security event logging
    logSecurityEvent: (event, userId, ip, metadata) => {
        exports.logger.warn('Security Event', {
            event,
            userId,
            ip,
            metadata,
            operation: 'SECURITY',
        });
    },
    // Performance monitoring
    logPerformance: (operation, duration, metadata) => {
        const logData = {
            operation,
            duration,
            ...metadata,
        };
        if (duration > 5000) { // Warn if operation takes longer than 5 seconds
            exports.logger.warn('Slow Operation', logData);
        }
        else {
            exports.logger.debug('Performance', logData);
        }
    },
};
// Create child loggers for different modules
const createModuleLogger = (module) => {
    return exports.logger.child({ module });
};
exports.createModuleLogger = createModuleLogger;
// Export specific loggers for common modules
exports.authLogger = (0, exports.createModuleLogger)('auth');
exports.dbLogger = (0, exports.createModuleLogger)('database');
exports.ocrLogger = (0, exports.createModuleLogger)('ocr');
exports.emailLogger = (0, exports.createModuleLogger)('email');
exports.reportLogger = (0, exports.createModuleLogger)('reports');
exports.storageLogger = (0, exports.createModuleLogger)('storage');
exports.default = exports.logger;
//# sourceMappingURL=logger.js.map