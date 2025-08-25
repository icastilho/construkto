import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import fastifyJwt from '@fastify/jwt';
import cookie from '@fastify/cookie';

import { environment } from './config/environment';
import { database } from './config/database';
import { storageService } from './services/storage';
import { logger } from './utils/logger';

// Import security middleware
import securityMiddleware, { authRateLimit, contentTypeValidation } from './middleware/security';
import lgpdMiddleware from './middleware/lgpd';
import auditMiddleware from './middleware/auditLog';
import validationMiddleware from './middleware/validation';

// Import route modules
import authRoutes from './routes/auth';
import projectRoutes from './routes/project';
import materialRoutes from './routes/material';
import { storageRoutes } from './routes/storage';
import { budgetRoutes } from './routes/budget';
import { progressRoutes } from './routes/progress';
import { reportRoutes } from './routes/report';

const fastify = Fastify({
  logger: false, // Use custom logger
  bodyLimit: 50 * 1024 * 1024, // 50MB limit for file uploads
  requestTimeout: 60000, // 60 seconds timeout
  trustProxy: environment.nodeEnv === 'production', // Trust proxy in production
  ignoreTrailingSlash: true,
  caseSensitive: false,
});

// Global error handler
fastify.setErrorHandler((error, request, reply) => {
  logger.error('Request error', {
    method: request.method,
    url: request.url,
    error: error.message,
    stack: error.stack,
    requestId: request.id
  });

  // Don't expose internal errors in production
  const isProduction = environment.nodeEnv === 'production';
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
  await fastify.register(securityMiddleware, {
    corsOrigins: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:80',
      environment.corsOrigin,
      ...(environment.corsOrigin?.split(',') || []),
    ].filter(Boolean),
    rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100'),
    enableSecureHeaders: true,
    enableHttpsRedirect: environment.nodeEnv === 'production',
    trustProxy: environment.nodeEnv === 'production',
  });

  // LGPD compliance middleware
  await fastify.register(lgpdMiddleware, {
    enableConsentTracking: true,
    enableDataMinimization: environment.nodeEnv === 'production',
    enablePurposeLimitation: true,
    enableRetentionLimits: environment.nodeEnv === 'production',
    auditLogRetention: 365,
    anonymizationAfter: 1095,
  });

  // Audit logging middleware
  await fastify.register(auditMiddleware, {
    enabled: true,
    logLevel: environment.nodeEnv === 'production' ? 'medium_and_above' : 'all',
    retentionDays: 365,
    externalMonitoring: environment.nodeEnv === 'production',
    alertingEnabled: true,
    alertingThreshold: 'high',
  });

  // File upload plugin with security
  await fastify.register(multipart, {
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
  fastify.addHook('preValidation', contentTypeValidation);

  // JWT plugin
  await fastify.register(fastifyJwt, {
    secret: environment.jwt.secret,
    cookie: {
      cookieName: 'token',
      signed: false,
    },
  });

  // Cookie plugin
  await fastify.register(cookie, {
    secret: environment.jwt.secret,
  });
}

// Register routes
async function registerRoutes() {
  // Health check endpoint
  fastify.get('/health', async () => {
    const dbHealthy = await database.healthCheck();
    const storageHealthy = await storageService.healthCheck();
    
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
    await fastify.register(authRateLimit);
    await fastify.register(authRoutes, { prefix: '/auth' });
  }, { prefix: '/api/v1' });

  // Protected API routes with authentication
  await fastify.register(async function (fastify) {
    // Add authentication requirement for all routes in this scope
    fastify.addHook('onRequest', async (request, reply) => {
      // Skip authentication for health checks
      if (request.url.includes('/health')) return;
      
      try {
        await request.jwtVerify();
      } catch (err) {
        // Log failed authentication attempt
        if (fastify.auditLogger) {
          await fastify.auditLogger.logAuthEvent(
            'access_denied',
            request,
            'failure',
            { reason: 'invalid_token', error: err.message }
          );
        }
        reply.status(401).send({
          error: 'Unauthorized',
          message: 'Token de acesso inválido ou expirado',
        });
      }
    });
    
    await fastify.register(projectRoutes, { prefix: '/projects' });
    await fastify.register(materialRoutes, { prefix: '/materials' });
    await fastify.register(storageRoutes, { prefix: '/storage' });
    await fastify.register(budgetRoutes, { prefix: '/budget' });
    await fastify.register(progressRoutes, { prefix: '/progress' });
    await fastify.register(reportRoutes, { prefix: '/reports' });
  }, { prefix: '/api/v1' });

  // Root endpoint
  fastify.get('/', async () => {
    return {
      success: true,
      message: 'Construkto API - Sistema de Gestão de Obras',
      version: '1.0.0',
      environment: environment.nodeEnv,
      timestamp: new Date().toISOString(),
    };
  });
}

// Initialize services
async function initializeServices() {
  try {
    // Initialize database connection
    await database.connect();
    logger.info('Database initialized successfully');

    // Initialize storage service (skip in development with mock enabled)
    if (process.env.ENABLE_MOCK_STORAGE !== 'true') {
      await storageService.initializeBucket();
      logger.info('Storage service initialized successfully');
    } else {
      logger.info('Using mock storage service - skipping initialization');
    }

  } catch (error) {
    logger.error('Failed to initialize services', {
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
}

// Graceful shutdown
async function gracefulShutdown() {
  logger.info('Starting graceful shutdown...');
  
  try {
    await fastify.close();
    await database.disconnect();
    logger.info('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown', { error: error.message });
    process.exit(1);
  }
}

// Handle shutdown signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', {
    error: error.message,
    stack: error.stack
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled promise rejection', {
    reason,
    promise
  });
  process.exit(1);
});

// Start server
async function start() {
  try {
    logger.info('Starting Construkto Backend Server...', {
      nodeEnv: environment.nodeEnv,
      port: environment.port,
      version: '1.0.0'
    });

    // Initialize services first
    await initializeServices();

    // Register plugins and routes
    await registerPlugins();
    await registerRoutes();

    // Start listening
    const address = await fastify.listen({
      port: environment.port,
      host: '0.0.0.0', // Always bind to all interfaces for Docker compatibility
    });

    logger.info('Server started successfully', {
      address,
      environment: environment.nodeEnv,
      version: '1.0.0'
    });

  } catch (error) {
    logger.error('Failed to start server', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
}

// Start the server
start();

export default fastify;