import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';
import { authService } from '../services/auth';
import { AuthenticatedRequest, ApiError } from '../types/auth';
import { authLogger } from '../utils/logger';

// Extend FastifyRequest to include user and sessionId
declare module 'fastify' {
  interface FastifyRequest {
    user?: any;
    sessionId?: string;
  }
}

// Authentication middleware
export const authenticate = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        success: false,
        message: 'Token de autenticação não fornecido',
        code: 'MISSING_TOKEN'
      } as ApiError);
    }

    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      return reply.status(401).send({
        success: false,
        message: 'Formato de token inválido',
        code: 'INVALID_TOKEN_FORMAT'
      } as ApiError);
    }

    // Verify token and get user
    const { user, sessionId } = await authService.verifyToken(token);

    // Attach user and session to request
    request.user = user;
    request.sessionId = sessionId;

  } catch (error) {
    authLogger.warn('Authentication failed', {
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
    } else if (error.message.includes('Sessão inválida')) {
      message = 'Sessão inválida ou expirada';
      code = 'SESSION_INVALID';
    }

    return reply.status(statusCode).send({
      success: false,
      message,
      code
    } as ApiError);
  }
};

// Optional authentication middleware (doesn't fail if no token)
export const optionalAuth = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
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
    const { user, sessionId } = await authService.verifyToken(token);

    // Attach user and session to request
    request.user = user;
    request.sessionId = sessionId;

  } catch (error) {
    // Log warning but don't fail the request
    authLogger.debug('Optional authentication failed', {
      error: error.message,
      ip: request.ip,
      operation: 'OPTIONAL_AUTH'
    });
  }
};

// Email verification required middleware
export const requireEmailVerification = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  if (!request.user) {
    return reply.status(401).send({
      success: false,
      message: 'Autenticação necessária',
      code: 'AUTHENTICATION_REQUIRED'
    } as ApiError);
  }

  if (!request.user.emailVerified) {
    return reply.status(403).send({
      success: false,
      message: 'Verificação de email necessária',
      code: 'EMAIL_VERIFICATION_REQUIRED'
    } as ApiError);
  }
};

// Rate limiting for authentication endpoints
export const authRateLimit = {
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
export const securityHeaders = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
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

// Request logging middleware
export const requestLogger = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const startTime = Date.now();

  // Log request
  authLogger.info('Request received', {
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
    
    authLogger.info('Request completed', {
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      duration,
      userId: request.user?.id,
      operation: 'RESPONSE'
    });
  });
};

// Error handler for authentication routes
export const authErrorHandler = (
  error: Error,
  request: FastifyRequest,
  reply: FastifyReply
) => {
  authLogger.error('Authentication error', {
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
  } else if (error.message.includes('não encontrado') || error.message.includes('not found')) {
    statusCode = 404;
    message = error.message;
    code = 'NOT_FOUND';
  } else if (error.message.includes('não autorizado') || error.message.includes('unauthorized')) {
    statusCode = 401;
    message = error.message;
    code = 'UNAUTHORIZED';
  } else if (error.message.includes('Credenciais inválidas')) {
    statusCode = 401;
    message = 'Email ou senha incorretos';
    code = 'INVALID_CREDENTIALS';
  } else if (error.message.includes('já está em uso')) {
    statusCode = 409;
    message = error.message;
    code = 'CONFLICT';
  }

  return reply.status(statusCode).send({
    success: false,
    message,
    code
  } as ApiError);
};

// Validation middleware factory
export const validateSchema = (schema: any) => {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    try {
      const validatedData = schema.parse(request.body);
      request.body = validatedData;
    } catch (error) {
      if (error.errors) {
        const validationErrors = error.errors.map((err: any) => `${err.path.join('.')}: ${err.message}`);
        
        return reply.status(400).send({
          success: false,
          message: 'Dados inválidos',
          errors: validationErrors,
          code: 'VALIDATION_ERROR'
        } as ApiError);
      }
      
      return reply.status(400).send({
        success: false,
        message: 'Dados inválidos',
        code: 'VALIDATION_ERROR'
      } as ApiError);
    }
  };
};

// CORS configuration for auth routes
export const corsOptions = {
  origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);
    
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

export { authService };