import { z } from 'zod';
export declare const registerSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
    name?: string;
    phone?: string;
}, {
    email?: string;
    password?: string;
    name?: string;
    phone?: string;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
}, {
    email?: string;
    password?: string;
}>;
export declare const passwordResetRequestSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
}, {
    email?: string;
}>;
export declare const passwordResetSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password?: string;
    token?: string;
}, {
    password?: string;
    token?: string;
}>;
export declare const emailVerificationSchema: z.ZodObject<{
    token: z.ZodString;
}, "strip", z.ZodTypeAny, {
    token?: string;
}, {
    token?: string;
}>;
export declare const refreshTokenSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken?: string;
}, {
    refreshToken?: string;
}>;
export declare const updateProfileSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    phone?: string;
}, {
    name?: string;
    phone?: string;
}>;
export declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    currentPassword?: string;
    newPassword?: string;
}, {
    currentPassword?: string;
    newPassword?: string;
}>;
export type RegisterRequest = z.infer<typeof registerSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;
export type PasswordReset = z.infer<typeof passwordResetSchema>;
export type EmailVerification = z.infer<typeof emailVerificationSchema>;
export type RefreshToken = z.infer<typeof refreshTokenSchema>;
export type UpdateProfile = z.infer<typeof updateProfileSchema>;
export type ChangePassword = z.infer<typeof changePasswordSchema>;
export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    emailVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface JWTPayload {
    userId: string;
    email: string;
    name: string;
    iat?: number;
    exp?: number;
}
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export interface LoginResponse {
    user: User;
    tokens: AuthTokens;
}
export interface RegisterResponse {
    user: User;
    tokens: AuthTokens;
    message: string;
}
export interface AuthContext {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}
export interface PasswordResetToken {
    id: string;
    userId: string;
    token: string;
    expiresAt: Date;
    used: boolean;
    createdAt: Date;
}
export interface EmailVerificationToken {
    id: string;
    userId: string;
    token: string;
    expiresAt: Date;
    used: boolean;
    createdAt: Date;
}
export interface UserSession {
    id: string;
    userId: string;
    tokenHash: string;
    refreshTokenHash?: string;
    deviceInfo?: string;
    ipAddress?: string;
    expiresAt: Date;
    createdAt: Date;
    lastUsedAt: Date;
}
export interface AuthenticatedRequest {
    user: User;
    sessionId: string;
}
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message: string;
    errors?: string[];
    pagination?: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}
export interface ApiError {
    success: false;
    message: string;
    errors?: string[];
    code?: string;
}
//# sourceMappingURL=auth.d.ts.map