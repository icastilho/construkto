"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.corsOptions = exports.validateSchema = exports.authErrorHandler = exports.requestLogger = exports.securityHeaders = exports.authRateLimit = exports.requireEmailVerification = exports.optionalAuth = exports.authenticate = void 0;
const auth_1 = require("../services/auth");
Object.defineProperty(exports, "authService", { enumerable: true, get: function () { return auth_1.authService; } });
const logger_1 = require("../utils/logger");
// Authentication middleware
const authenticate = async (request, reply) => {
    try {
        const authHeader = request.headers.authorization;
        if (!authHeader) {
            return reply.status(401).send({
                success: false,
                message: 'Token de autenticação não fornecido',
                code: 'MISSING_TOKEN'
            });
        }
        const token = authHeader.replace('Bearer ', '');
        if (!token) {
            return reply.status(401).send({
                success: false,
                message: 'Formato de token inválido',
                code: 'INVALID_TOKEN_FORMAT'
            });
        }
        // Verify token and get user
        const { user, sessionId } = await auth_1.authService.verifyToken(token);
        // Attach user and session to request
        request.user = user;
        request.sessionId = sessionId;
    }
    catch (error) {
        logger_1.authLogger.warn('Authentication failed', {
            error: error.message,
            ip: request.ip,
            userAgent: request.headers['user-agent'],
            operation: 'AUTHENTICATE'
        });
        let statusCode = 401;
        let message = 'Token inválido';
        let code = 'INVALID_TOKEN';
        if (error.message.includes('expirado')) {
            message = 'Token expirado';
            code = 'TOKEN_EXPIRED';
        }
        else if (error.message.includes('Sessão inválida')) {
            message = 'Sessão inválida ou expirada';
            code = 'SESSION_INVALID';
        }
        return reply.status(statusCode).send({
            success: false,
            message,
            code
        });
    }
};
exports.authenticate = authenticate;
// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (request, reply) => {
    try {
        const authHeader = request.headers.authorization;
        if (!authHeader) {
            return; // No token provided, continue without authentication
        }
        const token = authHeader.replace('Bearer ', '');
        if (!token) {
            return; // Invalid token format, continue without authentication
        }
        // Try to verify token and get user
        const { user, sessionId } = await auth_1.authService.verifyToken(token);
        // Attach user and session to request
        request.user = user;
        request.sessionId = sessionId;
    }
    catch (error) {
        // Log warning but don't fail the request
        logger_1.authLogger.debug('Optional authentication failed', {
            error: error.message,
            ip: request.ip,
            operation: 'OPTIONAL_AUTH'
        });
    }
};
exports.optionalAuth = optionalAuth;
// Email verification required middleware
const requireEmailVerification = async (request, reply) => {
    if (!request.user) {
        return reply.status(401).send({
            success: false,
            message: 'Autenticação necessária',
            code: 'AUTHENTICATION_REQUIRED'
        });
    }
    if (!request.user.emailVerified) {
        return reply.status(403).send({
            success: false,
            message: 'Verificação de email necessária',
            code: 'EMAIL_VERIFICATION_REQUIRED'
        });
    }
};
exports.requireEmailVerification = requireEmailVerification;
// Rate limiting for authentication endpoints
exports.authRateLimit = {
    // Login rate limiting - more restrictive
    login: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 5, // 5 attempts per 15 minutes
        message: {
            success: false,
            message: 'Muitas tentativas de login. Tente novamente em 15 minutos.',
            code: 'RATE_LIMIT_EXCEEDED'
        },
        standardHeaders: true,
        legacyHeaders: false,
    },
    // Registration rate limiting
    register: {
        windowMs: 60 * 60 * 1000, // 1 hour
        max: 3, // 3 registrations per hour per IP
        message: {
            success: false,
            message: 'Muitas tentativas de registro. Tente novamente em 1 hora.',
            code: 'RATE_LIMIT_EXCEEDED'
        },
        standardHeaders: true,
        legacyHeaders: false,
    },
    // Password reset rate limiting
    passwordReset: {
        windowMs: 60 * 60 * 1000, // 1 hour
        max: 3, // 3 password reset requests per hour
        message: {
            success: false,
            message: 'Muitas solicitações de redefinição de senha. Tente novamente em 1 hora.',
            code: 'RATE_LIMIT_EXCEEDED'
        },
        standardHeaders: true,
        legacyHeaders: false,
    },
    // General auth endpoints
    general: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // 100 requests per 15 minutes
        message: {
            success: false,
            message: 'Muitas solicitações. Tente novamente em alguns minutos.',
            code: 'RATE_LIMIT_EXCEEDED'
        },
        standardHeaders: true,
        legacyHeaders: false,
    }
};
// Security headers middleware
const securityHeaders = async (request, reply) => {
    // Remove sensitive headers
    reply.header('X-Powered-By', '');
    // Add security headers
    reply.header('X-Frame-Options', 'DENY');
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    reply.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    // HSTS for HTTPS
    if (request.protocol === 'https') {
        reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
};
exports.securityHeaders = securityHeaders;
// Request logging middleware
const requestLogger = async (request, reply) => {
    const startTime = Date.now();
    // Log request
    logger_1.authLogger.info('Request received', {
        method: request.method,
        url: request.url,
        ip: request.ip,
        userAgent: request.headers['user-agent'],
        userId: request.user?.id,
        operation: 'REQUEST'
    });
    // Log response when finished
    reply.addHook('onResponse', async (request, reply) => {
        const duration = Date.now() - startTime;
        logger_1.authLogger.info('Request completed', {
            method: request.method,
            url: request.url,
            statusCode: reply.statusCode,
            duration,
            userId: request.user?.id,
            operation: 'RESPONSE'
        });
    });
};
exports.requestLogger = requestLogger;
// Error handler for authentication routes
const authErrorHandler = (error, request, reply) => {
    logger_1.authLogger.error('Authentication error', {
        error: error.message,
        stack: error.stack,
        method: request.method,
        url: request.url,
        userId: request.user?.id,
        operation: 'ERROR'
    });
    // Determine error type and response
    let statusCode = 500;
    let message = 'Erro interno do servidor';
    let code = 'INTERNAL_ERROR';
    if (error.message.includes('inválido') || error.message.includes('invalid')) {
        statusCode = 400;
        message = error.message;
        code = 'VALIDATION_ERROR';
    }
    else if (error.message.includes('não encontrado') || error.message.includes('not found')) {
        statusCode = 404;
        message = error.message;
        code = 'NOT_FOUND';
    }
    else if (error.message.includes('não autorizado') || error.message.includes('unauthorized')) {
        statusCode = 401;
        message = error.message;
        code = 'UNAUTHORIZED';
    }
    else if (error.message.includes('Credenciais inválidas')) {
        statusCode = 401;
        message = 'Email ou senha incorretos';
        code = 'INVALID_CREDENTIALS';
    }
    else if (error.message.includes('já está em uso')) {
        statusCode = 409;
        message = error.message;
        code = 'CONFLICT';
    }
    return reply.status(statusCode).send({
        success: false,
        message,
        code
    });
};
exports.authErrorHandler = authErrorHandler;
// Validation middleware factory
const validateSchema = (schema) => {
    return async (request, reply) => {
        try {
            const validatedData = schema.parse(request.body);
            request.body = validatedData;
        }
        catch (error) {
            if (error.errors) {
                const validationErrors = error.errors.map((err) => `${err.path.join('.')}: ${err.message}`);
                return reply.status(400).send({
                    success: false,
                    message: 'Dados inválidos',
                    errors: validationErrors,
                    code: 'VALIDATION_ERROR'
                });
            }
            return reply.status(400).send({
                success: false,
                message: 'Dados inválidos',
                code: 'VALIDATION_ERROR'
            });
        }
    };
};
exports.validateSchema = validateSchema;
// CORS configuration for auth routes
exports.corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or Postman)
        if (!origin)
            return callback(null, true);
        // Allow localhost in development
        if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
            return callback(null, true);
        }
        // Add your production domains here
        const allowedOrigins = [
            'https://construkto.com',
            'https://app.construkto.com',
            'https://www.construkto.com'
        ];
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Acesso negado pelo CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
//# sourceMappingURL=auth.js.map