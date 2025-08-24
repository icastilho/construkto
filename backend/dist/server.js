"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const multipart_1 = __importDefault(require("@fastify/multipart"));
const jwt_1 = __importDefault(require("@fastify/jwt"));
const cookie_1 = __importDefault(require("@fastify/cookie"));
const environment_1 = require("./config/environment");
const database_1 = require("./config/database");
const storage_1 = require("./services/storage");
const logger_1 = require("./utils/logger");
// Import security middleware
const security_1 = __importStar(require("./middleware/security"));
const lgpd_1 = __importDefault(require("./middleware/lgpd"));
const auditLog_1 = __importDefault(require("./middleware/auditLog"));
// Import route modules
const auth_1 = require("./routes/auth");
const project_1 = require("./routes/project");
const material_1 = require("./routes/material");
const storage_2 = require("./routes/storage");
const budget_1 = require("./routes/budget");
const progress_1 = require("./routes/progress");
const report_1 = require("./routes/report");
const fastify = (0, fastify_1.default)({
    logger: false, // Use custom logger
    bodyLimit: 50 * 1024 * 1024, // 50MB limit for file uploads
    requestTimeout: 60000, // 60 seconds timeout
    trustProxy: environment_1.environment.nodeEnv === 'production', // Trust proxy in production
    ignoreTrailingSlash: true,
    caseSensitive: false,
});
// Global error handler
fastify.setErrorHandler((error, request, reply) => {
    logger_1.logger.error('Request error', {
        method: request.method,
        url: request.url,
        error: error.message,
        stack: error.stack,
        requestId: request.id
    });
    // Don't expose internal errors in production
    const isProduction = environment_1.environment.nodeEnv === 'production';
    const message = isProduction && error.statusCode >= 500
        ? 'Erro interno do servidor'
        : error.message;
    reply.status(error.statusCode || 500).send({
        success: false,
        message,
        ...(isProduction ? {} : { stack: error.stack })
    });
});
// Register plugins
async function registerPlugins() {
    // Enhanced security middleware
    await fastify.register(security_1.default, {
        corsOrigins: [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:80',
            environment_1.environment.corsOrigin,
            ...(environment_1.environment.corsOrigin?.split(',') || []),
        ].filter(Boolean),
        rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
        rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100'),
        enableSecureHeaders: true,
        enableHttpsRedirect: environment_1.environment.nodeEnv === 'production',
        trustProxy: environment_1.environment.nodeEnv === 'production',
    });
    // LGPD compliance middleware
    await fastify.register(lgpd_1.default, {
        enableConsentTracking: true,
        enableDataMinimization: environment_1.environment.nodeEnv === 'production',
        enablePurposeLimitation: true,
        enableRetentionLimits: environment_1.environment.nodeEnv === 'production',
        auditLogRetention: 365,
        anonymizationAfter: 1095,
    });
    // Audit logging middleware
    await fastify.register(auditLog_1.default, {
        enabled: true,
        logLevel: environment_1.environment.nodeEnv === 'production' ? 'medium_and_above' : 'all',
        retentionDays: 365,
        externalMonitoring: environment_1.environment.nodeEnv === 'production',
        alertingEnabled: true,
        alertingThreshold: 'high',
    });
    // File upload plugin with security
    await fastify.register(multipart_1.default, {
        limits: {
            fileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800'), // 50MB default
            files: 10,
            fieldNameSize: 100,
            fieldSize: 100,
            fields: 10,
        },
        attachFieldsToBody: true,
    });
    // Content type validation for all non-GET requests
    fastify.addHook('preValidation', security_1.contentTypeValidation);
    // JWT plugin
    await fastify.register(jwt_1.default, {
        secret: environment_1.environment.jwt.secret,
        cookie: {
            cookieName: 'token',
            signed: false,
        },
    });
    // Cookie plugin
    await fastify.register(cookie_1.default, {
        secret: environment_1.environment.jwt.secret,
    });
}
// Register routes
async function registerRoutes() {
    // Health check endpoint
    fastify.get('/health', async () => {
        const dbHealthy = await database_1.database.healthCheck();
        const storageHealthy = await storage_1.storageService.healthCheck();
        const isHealthy = dbHealthy && storageHealthy;
        return {
            success: isHealthy,
            status: isHealthy ? 'healthy' : 'unhealthy',
            timestamp: new Date().toISOString(),
            services: {
                database: dbHealthy ? 'connected' : 'disconnected',
                storage: storageHealthy ? 'connected' : 'disconnected',
            },
        };
    });
    // Authentication routes with enhanced rate limiting
    await fastify.register(async function (fastify) {
        // Apply strict rate limiting for auth endpoints
        await fastify.register(security_1.authRateLimit);
        await fastify.register(auth_1.authRoutes, { prefix: '/auth' });
    }, { prefix: '/api/v1' });
    // Protected API routes with authentication
    await fastify.register(async function (fastify) {
        // Add authentication requirement for all routes in this scope
        fastify.addHook('onRequest', async (request, reply) => {
            // Skip authentication for health checks
            if (request.url.includes('/health'))
                return;
            try {
                await request.jwtVerify();
            }
            catch (err) {
                // Log failed authentication attempt
                if (fastify.auditLogger) {
                    await fastify.auditLogger.logAuthEvent('access_denied', request, 'failure', { reason: 'invalid_token', error: err.message });
                }
                reply.status(401).send({
                    error: 'Unauthorized',
                    message: 'Token de acesso inválido ou expirado',
                });
            }
        });
        await fastify.register(project_1.projectRoutes, { prefix: '/projects' });
        await fastify.register(material_1.materialRoutes, { prefix: '/materials' });
        await fastify.register(storage_2.storageRoutes, { prefix: '/storage' });
        await fastify.register(budget_1.budgetRoutes, { prefix: '/budget' });
        await fastify.register(progress_1.progressRoutes, { prefix: '/progress' });
        await fastify.register(report_1.reportRoutes, { prefix: '/reports' });
    }, { prefix: '/api/v1' });
    // Root endpoint
    fastify.get('/', async () => {
        return {
            success: true,
            message: 'Construkto API - Sistema de Gestão de Obras',
            version: '1.0.0',
            environment: environment_1.environment.nodeEnv,
            timestamp: new Date().toISOString(),
        };
    });
}
// Initialize services
async function initializeServices() {
    try {
        // Initialize database connection
        await database_1.database.initialize();
        logger_1.logger.info('Database initialized successfully');
        // Initialize storage service
        await storage_1.storageService.initializeBucket();
        logger_1.logger.info('Storage service initialized successfully');
    }
    catch (error) {
        logger_1.logger.error('Failed to initialize services', {
            error: error.message,
            stack: error.stack
        });
        throw error;
    }
}
// Graceful shutdown
async function gracefulShutdown() {
    logger_1.logger.info('Starting graceful shutdown...');
    try {
        await fastify.close();
        await database_1.database.close();
        logger_1.logger.info('Graceful shutdown completed');
        process.exit(0);
    }
    catch (error) {
        logger_1.logger.error('Error during shutdown', { error: error.message });
        process.exit(1);
    }
}
// Handle shutdown signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger_1.logger.error('Uncaught exception', {
        error: error.message,
        stack: error.stack
    });
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    logger_1.logger.error('Unhandled promise rejection', {
        reason,
        promise
    });
    process.exit(1);
});
// Start server
async function start() {
    try {
        logger_1.logger.info('Starting Construkto Backend Server...', {
            nodeEnv: environment_1.environment.nodeEnv,
            port: environment_1.environment.port,
            version: '1.0.0'
        });
        // Initialize services first
        await initializeServices();
        // Register plugins and routes
        await registerPlugins();
        await registerRoutes();
        // Start listening
        const address = await fastify.listen({
            port: environment_1.environment.port,
            host: environment_1.environment.nodeEnv === 'production' ? '0.0.0.0' : 'localhost',
        });
        logger_1.logger.info('Server started successfully', {
            address,
            environment: environment_1.environment.nodeEnv,
            version: '1.0.0'
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to start server', {
            error: error.message,
            stack: error.stack
        });
        process.exit(1);
    }
}
// Start the server
start();
exports.default = fastify;
//# sourceMappingURL=server.js.map