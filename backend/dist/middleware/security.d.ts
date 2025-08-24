import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
export interface SecurityConfig {
    corsOrigins: string[];
    rateLimitWindow: number;
    rateLimitMax: number;
    enableSecureHeaders: boolean;
    enableHttpsRedirect: boolean;
    trustProxy: boolean;
}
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
export declare function securityMiddleware(fastify: FastifyInstance, config?: Partial<SecurityConfig>): Promise<void>;
export declare function authRateLimit(fastify: FastifyInstance): Promise<void>;
export declare function apiKeyMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
export declare function contentTypeValidation(request: FastifyRequest, reply: FastifyReply): Promise<never>;
export default securityMiddleware;
//# sourceMappingURL=security.d.ts.map