"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_1 = __importDefault(require("../services/auth"));
const logger_1 = require("../utils/logger");
require("../types/jwt");
class AuthController {
    // User registration
    async register(request, reply) {
        try {
            const userData = request.body;
            const result = await auth_1.default.register(userData);
            logger_1.logger.info('User registration successful', {
                userId: result.user.id,
                email: result.user.email,
                ip: request.ip,
                userAgent: request.headers['user-agent'],
                operation: 'REGISTER'
            });
            reply.status(201).send({
                success: true,
                data: result,
                message: result.message
            });
        }
        catch (error) {
            logger_1.logger.error('User registration failed', {
                email: request.body.email,
                error: error instanceof Error ? error.message : String(error),
                ip: request.ip,
                operation: 'REGISTER'
            });
            throw error;
        }
    }
    // User login
    async login(request, reply) {
        try {
            const credentials = request.body;
            const result = await auth_1.default.login(credentials);
            logger_1.logger.info('User login successful', {
                userId: result.user.id,
                email: result.user.email,
                ip: request.ip,
                userAgent: request.headers['user-agent'],
                operation: 'LOGIN'
            });
            reply.status(200).send({
                success: true,
                data: result,
                message: 'Login realizado com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.warn('User login failed', {
                email: request.body.email,
                error: error instanceof Error ? error.message : String(error),
                ip: request.ip,
                operation: 'LOGIN'
            });
            throw error;
        }
    }
    // Token refresh
    async refreshToken(request, reply) {
        try {
            const { refreshToken } = request.body;
            const tokens = await auth_1.default.refreshToken(refreshToken);
            reply.status(200).send({
                success: true,
                data: tokens,
                message: 'Token renovado com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.warn('Token refresh failed', {
                error: error instanceof Error ? error.message : String(error),
                ip: request.ip,
                operation: 'REFRESH_TOKEN'
            });
            throw error;
        }
    }
    // User logout
    async logout(request, reply) {
        try {
            if (!request.sessionId) {
                return reply.status(400).send({
                    success: false,
                    message: 'Sessão não encontrada'
                });
            }
            await auth_1.default.logout(request.sessionId);
            logger_1.logger.info('User logout successful', {
                userId: request.user?.id,
                sessionId: request.sessionId,
                ip: request.ip,
                operation: 'LOGOUT'
            });
            reply.status(200).send({
                success: true,
                message: 'Logout realizado com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.error('User logout failed', {
                userId: request.user?.id,
                sessionId: request.sessionId,
                error: error instanceof Error ? error.message : String(error),
                operation: 'LOGOUT'
            });
            throw error;
        }
    }
    // Logout from all devices
    async logoutAll(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            await auth_1.default.logoutAll(request.user.id);
            logger_1.logger.info('User logout all successful', {
                userId: request.user.id,
                ip: request.ip,
                operation: 'LOGOUT_ALL'
            });
            reply.status(200).send({
                success: true,
                message: 'Logout realizado em todos os dispositivos'
            });
        }
        catch (error) {
            logger_1.logger.error('User logout all failed', {
                userId: request.user?.id,
                error: error instanceof Error ? error.message : String(error),
                operation: 'LOGOUT_ALL'
            });
            throw error;
        }
    }
    // Get current user profile
    async getProfile(request, reply) {
        try {
            if (!request.user) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            reply.status(200).send({
                success: true,
                data: request.user,
                message: 'Perfil obtido com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.error('Get profile failed', {
                userId: request.user?.id,
                error: error instanceof Error ? error.message : String(error),
                operation: 'GET_PROFILE'
            });
            throw error;
        }
    }
    // Update user profile
    async updateProfile(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const updateData = request.body;
            const updatedUser = await auth_1.default.updateProfile(request.user.id, updateData);
            logger_1.logger.info('Profile updated successfully', {
                userId: request.user.id,
                updatedFields: Object.keys(updateData),
                operation: 'UPDATE_PROFILE'
            });
            reply.status(200).send({
                success: true,
                data: updatedUser,
                message: 'Perfil atualizado com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.error('Profile update failed', {
                userId: request.user?.id,
                error: error instanceof Error ? error.message : String(error),
                operation: 'UPDATE_PROFILE'
            });
            throw error;
        }
    }
    // Change password
    async changePassword(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { currentPassword, newPassword } = request.body;
            await auth_1.default.changePassword(request.user.id, currentPassword, newPassword);
            logger_1.logger.info('Password changed successfully', {
                userId: request.user.id,
                operation: 'CHANGE_PASSWORD'
            });
            reply.status(200).send({
                success: true,
                message: 'Senha alterada com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.warn('Password change failed', {
                userId: request.user?.id,
                error: error instanceof Error ? error.message : String(error),
                operation: 'CHANGE_PASSWORD'
            });
            throw error;
        }
    }
    // Request password reset
    async requestPasswordReset(request, reply) {
        try {
            const { email } = request.body;
            const token = await auth_1.default.generatePasswordResetToken(email);
            // TODO: Send email with reset link
            // await emailService.sendPasswordResetEmail(email, token);
            logger_1.logger.info('Password reset requested', {
                email,
                ip: request.ip,
                operation: 'PASSWORD_RESET_REQUEST'
            });
            reply.status(200).send({
                success: true,
                message: 'Instruções para redefinir a senha foram enviadas para seu email'
            });
        }
        catch (error) {
            logger_1.logger.warn('Password reset request failed', {
                email: request.body.email,
                error: error instanceof Error ? error.message : String(error),
                ip: request.ip,
                operation: 'PASSWORD_RESET_REQUEST'
            });
            // Always return success to prevent email enumeration
            reply.status(200).send({
                success: true,
                message: 'Instruções para redefinir a senha foram enviadas para seu email'
            });
        }
    }
    // Reset password
    async resetPassword(request, reply) {
        try {
            const { token, password } = request.body;
            await auth_1.default.resetPassword(token, password);
            logger_1.logger.info('Password reset successful', {
                ip: request.ip,
                operation: 'PASSWORD_RESET'
            });
            reply.status(200).send({
                success: true,
                message: 'Senha redefinida com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.warn('Password reset failed', {
                error: error instanceof Error ? error.message : String(error),
                ip: request.ip,
                operation: 'PASSWORD_RESET'
            });
            throw error;
        }
    }
    // Verify email
    async verifyEmail(request, reply) {
        try {
            const { token } = request.body;
            await auth_1.default.verifyEmail(token);
            logger_1.logger.info('Email verification successful', {
                ip: request.ip,
                operation: 'EMAIL_VERIFICATION'
            });
            reply.status(200).send({
                success: true,
                message: 'Email verificado com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.warn('Email verification failed', {
                error: error instanceof Error ? error.message : String(error),
                ip: request.ip,
                operation: 'EMAIL_VERIFICATION'
            });
            throw error;
        }
    }
    // Resend email verification
    async resendEmailVerification(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            if (request.user.emailVerified) {
                return reply.status(400).send({
                    success: false,
                    message: 'Email já verificado'
                });
            }
            const token = await auth_1.default.generateEmailVerificationToken(request.user.id);
            // TODO: Send verification email
            // await emailService.sendVerificationEmail(request.user.email, token);
            logger_1.logger.info('Email verification resent', {
                userId: request.user.id,
                email: request.user.email,
                operation: 'RESEND_EMAIL_VERIFICATION'
            });
            reply.status(200).send({
                success: true,
                message: 'Email de verificação reenviado'
            });
        }
        catch (error) {
            logger_1.logger.error('Resend email verification failed', {
                userId: request.user?.id,
                error: error instanceof Error ? error.message : String(error),
                operation: 'RESEND_EMAIL_VERIFICATION'
            });
            throw error;
        }
    }
    // Health check for auth service
    async healthCheck(request, reply) {
        try {
            // Check database connectivity and auth service health
            const dbHealthy = await auth_1.default.healthCheck();
            reply.status(200).send({
                success: true,
                data: {
                    service: 'auth',
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    database: dbHealthy ? 'connected' : 'disconnected'
                },
                message: 'Serviço de autenticação funcionando'
            });
        }
        catch (error) {
            reply.status(503).send({
                success: false,
                data: {
                    service: 'auth',
                    status: 'unhealthy',
                    timestamp: new Date().toISOString(),
                    error: error.message
                },
                message: 'Serviço de autenticação indisponível'
            });
        }
    }
}
exports.AuthController = AuthController;
exports.default = new AuthController();
//# sourceMappingURL=auth.js.map