import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { randomUUID } from 'crypto';

// Security configuration
export interface SecurityConfig {
  corsOrigins: string[];
  rateLimitWindow: number;
  rateLimitMax: number;
  enableSecureHeaders: boolean;
  enableHttpsRedirect: boolean;
  trustProxy: boolean;
}

// Default security configuration
const defaultSecurityConfig: SecurityConfig = {
  corsOrigins: ['http://localhost:3000', 'http://localhost:3001'],
  rateLimitWindow: 15 * 60 * 1000, // 15 minutes
  rateLimitMax: 100, // requests per window
  enableSecureHeaders: true,
  enableHttpsRedirect: false,
  trustProxy: false,
};

// Request context security information
declare module 'fastify' {
  interface FastifyRequest {
    security: {
      requestId: string;
      userAgent: string;
      ipAddress: string;
      timestamp: Date;
      isSecure: boolean;
    };
  }
}

// Security middleware plugin
export async function securityMiddleware(
  fastify: FastifyInstance,
  config: Partial<SecurityConfig> = {}
) {
  const securityConfig = { ...defaultSecurityConfig, ...config };

  // Trust proxy for correct IP detection
  if (securityConfig.trustProxy) {
    fastify.server.set('trust proxy', true);
  }

  // Security headers with Helmet
  if (securityConfig.enableSecureHeaders) {
    await fastify.register(helmet, {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
          fontSrc: ["'self'", "data:"],
          connectSrc: ["'self'", "https:", "wss:"],
          mediaSrc: ["'self'"],
          objectSrc: ["'none'"],
          childSrc: ["'self'"],
          frameAncestors: ["'none'"],
          formAction: ["'self'"],
          upgradeInsecureRequests: process.env.NODE_ENV === 'production',
        },
      },
      crossOriginEmbedderPolicy: false, // Disable for compatibility
      hsts: process.env.NODE_ENV === 'production' ? {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      } : false,
    });
  }

  // CORS configuration
  await fastify.register(cors, {
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) {
        callback(null, true);
        return;
      }

      // Check if origin is in allowed list
      const isAllowed = securityConfig.corsOrigins.some(allowedOrigin => {
        if (allowedOrigin === '*') return true;
        if (allowedOrigin === origin) return true;
        // Support wildcard patterns
        if (allowedOrigin.includes('*')) {
          const pattern = allowedOrigin.replace(/\*/g, '.*');
          return new RegExp(pattern).test(origin);
        }
        return false;
      });

      if (isAllowed) {
        callback(null, true);
      } else {
        fastify.log.warn(`CORS blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Origin',
      'X-Requested-With',
      'Content-Type',
      'Accept',
      'Authorization',
      'X-Request-ID',
      'X-API-Key',
    ],
    exposedHeaders: ['X-Request-ID', 'X-Rate-Limit-Remaining'],
  });

  // Rate limiting
  await fastify.register(rateLimit, {
    max: securityConfig.rateLimitMax,
    timeWindow: securityConfig.rateLimitWindow,
    keyGenerator: (request: FastifyRequest) => {
      // Use IP address for rate limiting
      return request.ip || 'unknown';
    },
    errorResponseBuilder: (request: FastifyRequest, context) => ({
      error: 'Rate limit exceeded',
      message: `Too many requests from this IP. Try again in ${Math.ceil(context.ttl / 1000)} seconds.`,
      statusCode: 429,
      retryAfter: Math.ceil(context.ttl / 1000),
    }),
    onExceeding: (request: FastifyRequest) => {
      fastify.log.warn(`Rate limit exceeded for IP: ${request.ip}`);
    },
    // Skip rate limiting for health checks
    skip: (request: FastifyRequest) => {
      return request.url === '/api/v1/health' || request.url === '/health';
    },
  });

  // Request security context middleware
  fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    // Generate unique request ID
    const requestId = randomUUID();
    
    // Add security context to request
    request.security = {
      requestId,
      userAgent: request.headers['user-agent'] || 'unknown',
      ipAddress: request.ip || 'unknown',
      timestamp: new Date(),
      isSecure: request.protocol === 'https' || request.headers['x-forwarded-proto'] === 'https',
    };

    // Add request ID to response headers
    reply.header('X-Request-ID', requestId);

    // Log security-relevant request information
    fastify.log.info({
      requestId,
      method: request.method,
      url: request.url,
      ip: request.security.ipAddress,
      userAgent: request.security.userAgent,
      isSecure: request.security.isSecure,
    }, 'Security: Request received');
  });

  // HTTPS redirect middleware (production only)
  if (securityConfig.enableHttpsRedirect && process.env.NODE_ENV === 'production') {
    fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.security.isSecure) {
        const httpsUrl = `https://${request.hostname}${request.url}`;
        fastify.log.info(`Redirecting HTTP to HTTPS: ${httpsUrl}`);
        return reply.status(301).redirect(httpsUrl);
      }
    });
  }

  // Security response headers
  fastify.addHook('onSend', async (request: FastifyRequest, reply: FastifyReply) => {
    // Add additional security headers
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('X-XSS-Protection', '1; mode=block');
    reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    reply.header('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    
    // Remove server information
    reply.removeHeader('Server');
    reply.removeHeader('X-Powered-By');
    
    // Add cache control for sensitive endpoints
    if (request.url.includes('/auth/') || request.url.includes('/user/')) {
      reply.header('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      reply.header('Pragma', 'no-cache');
      reply.header('Expires', '0');
    }
  });
}

// Specific rate limiting for sensitive endpoints
export async function authRateLimit(fastify: FastifyInstance) {
  await fastify.register(rateLimit, {
    max: 5, // Very restrictive for auth endpoints
    timeWindow: 15 * 60 * 1000, // 15 minutes
    keyGenerator: (request: FastifyRequest) => {
      // Combine IP and potential email for more strict limiting
      const email = request.body && typeof request.body === 'object' && 'email' in request.body 
        ? (request.body as any).email 
        : '';
      return `${request.ip}-${email}`;
    },
    errorResponseBuilder: () => ({
      error: 'Authentication rate limit exceeded',
      message: 'Too many authentication attempts. Please try again later.',
      statusCode: 429,
    }),
  });
}

// API key middleware for external integrations
export async function apiKeyMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const apiKey = request.headers['x-api-key'] as string;
  
  if (!apiKey) {
    return reply.status(401).send({
      error: 'API key required',
      message: 'X-API-Key header is required for this endpoint',
    });
  }

  // Validate API key (implement your API key validation logic)
  const isValidKey = await validateApiKey(apiKey);
  
  if (!isValidKey) {
    request.log.warn(`Invalid API key used: ${apiKey.substring(0, 8)}...`);
    return reply.status(401).send({
      error: 'Invalid API key',
      message: 'The provided API key is invalid or expired',
    });
  }
}

// API key validation (implement based on your requirements)
async function validateApiKey(apiKey: string): Promise<boolean> {
  // This is a placeholder - implement your actual API key validation
  // You might check against a database, cache, or external service
  
  const validApiKeys = process.env.VALID_API_KEYS?.split(',') || [];
  return validApiKeys.includes(apiKey);
}

// Content type validation middleware
export async function contentTypeValidation(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const contentType = request.headers['content-type'];
  
  if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
    if (!contentType) {
      return reply.status(400).send({
        error: 'Content-Type required',
        message: 'Content-Type header is required for this request',
      });
    }

    const allowedTypes = [
      'application/json',
      'multipart/form-data',
      'application/x-www-form-urlencoded',
    ];

    const isAllowed = allowedTypes.some(type => contentType.includes(type));
    
    if (!isAllowed) {
      return reply.status(415).send({
        error: 'Unsupported Media Type',
        message: `Content-Type ${contentType} is not supported`,
      });
    }
  }
}

export default securityMiddleware;