import { User, AuthTokens, LoginResponse, RegisterResponse, RegisterRequest, LoginRequest } from '../types/auth';
declare class AuthService {
    private pool;
    constructor();
    register(userData: RegisterRequest): Promise<RegisterResponse>;
    login(credentials: LoginRequest): Promise<LoginResponse>;
    private generateTokens;
    private createSession;
    verifyToken(token: string): Promise<{
        user: User;
        sessionId: string;
    }>;
    refreshToken(refreshToken: string): Promise<AuthTokens>;
    logout(sessionId: string): Promise<void>;
    logoutAll(userId: string): Promise<void>;
    generatePasswordResetToken(email: string): Promise<string>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    private generateEmailVerificationTokenPrivate;
    verifyEmail(token: string): Promise<void>;
    getUserById(userId: string): Promise<User | null>;
    updateProfile(userId: string, updateData: any): Promise<User>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
    generateEmailVerificationToken(userId: string): Promise<string>;
    healthCheck(): Promise<boolean>;
    cleanExpiredSessions(): Promise<number>;
}
declare const _default: AuthService;
export default _default;
//# sourceMappingURL=auth.d.ts.map