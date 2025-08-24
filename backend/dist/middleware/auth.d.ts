import { FastifyRequest, FastifyReply } from 'fastify';
import { authService } from '../services/auth';
declare module 'fastify' {
    interface FastifyRequest {
        user?: any;
        sessionId?: string;
    }
}
export declare const authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare const optionalAuth: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare const requireEmailVerification: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare const authRateLimit: {
    login: {
        windowMs: number;
        max: number;
        message: {
            success: boolean;
            message: string;
            code: string;
        };
        standardHeaders: boolean;
        legacyHeaders: boolean;
    };
    register: {
        windowMs: number;
        max: number;
        message: {
            success: boolean;
            message: string;
            code: string;
        };
        standardHeaders: boolean;
        legacyHeaders: boolean;
    };
    passwordReset: {
        windowMs: number;
        max: number;
        message: {
            success: boolean;
            message: string;
            code: string;
        };
        standardHeaders: boolean;
        legacyHeaders: boolean;
    };
    general: {
        windowMs: number;
        max: number;
        message: {
            success: boolean;
            message: string;
            code: string;
        };
        standardHeaders: boolean;
        legacyHeaders: boolean;
    };
};
export declare const securityHeaders: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare const requestLogger: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare const authErrorHandler: (error: Error, request: FastifyRequest, reply: FastifyReply) => FastifyReply<import("fastify").RawServerDefault, import("http").IncomingMessage, import("http").ServerResponse<import("http").IncomingMessage>, import("fastify").RouteGenericInterface, unknown, import("fastify").FastifySchema, import("fastify").FastifyTypeProviderDefault, unknown>;
export declare const validateSchema: (schema: any) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare const corsOptions: {
    origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => void;
    credentials: boolean;
    methods: string[];
    allowedHeaders: string[];
};
export { authService };
//# sourceMappingURL=auth.d.ts.map