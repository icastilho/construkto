export interface JwtPayload {
    id: string;
    email: string;
    emailVerified: boolean;
    iat?: number;
    exp?: number;
}
declare module '@fastify/jwt' {
    interface FastifyJWT {
        payload: JwtPayload;
        user: JwtPayload;
    }
}
//# sourceMappingURL=jwt.d.ts.map