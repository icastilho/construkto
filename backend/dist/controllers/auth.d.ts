import { FastifyRequest, FastifyReply } from 'fastify';
import '../types/jwt';
import { RegisterRequest, LoginRequest, PasswordResetRequest, PasswordReset, EmailVerification, RefreshToken, UpdateProfile, ChangePassword } from '../types/auth';
export declare class AuthController {
    register(request: FastifyRequest<{
        Body: RegisterRequest;
    }>, reply: FastifyReply): Promise<void>;
    login(request: FastifyRequest<{
        Body: LoginRequest;
    }>, reply: FastifyReply): Promise<void>;
    refreshToken(request: FastifyRequest<{
        Body: RefreshToken;
    }>, reply: FastifyReply): Promise<void>;
    logout(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    logoutAll(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    getProfile(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    updateProfile(request: FastifyRequest<{
        Body: UpdateProfile;
    }>, reply: FastifyReply): Promise<void>;
    changePassword(request: FastifyRequest<{
        Body: ChangePassword;
    }>, reply: FastifyReply): Promise<void>;
    requestPasswordReset(request: FastifyRequest<{
        Body: PasswordResetRequest;
    }>, reply: FastifyReply): Promise<void>;
    resetPassword(request: FastifyRequest<{
        Body: PasswordReset;
    }>, reply: FastifyReply): Promise<void>;
    verifyEmail(request: FastifyRequest<{
        Body: EmailVerification;
    }>, reply: FastifyReply): Promise<void>;
    resendEmailVerification(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const _default: AuthController;
export default _default;
//# sourceMappingURL=auth.d.ts.map