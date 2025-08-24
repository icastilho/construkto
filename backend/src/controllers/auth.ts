import { FastifyRequest, FastifyReply } from 'fastify';
import authService from '../services/auth';
import { logger } from '../utils/logger';
import '../types/jwt';
import {
  RegisterRequest,
  LoginRequest,
  PasswordResetRequest,
  PasswordReset,
  EmailVerification,
  RefreshToken,
  UpdateProfile,
  ChangePassword,
  ApiResponse,
  LoginResponse,
  RegisterResponse,
  User
} from '../types/auth';

export class AuthController {

  // User registration
  async register(
    request: FastifyRequest<{ Body: RegisterRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const userData = request.body;
      const result = await authService.register(userData);

      logger.info('User registration successful', {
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
      } as ApiResponse<RegisterResponse>);

    } catch (error) {
      logger.error('User registration failed', {
        email: request.body.email,
        error: error instanceof Error ? error.message : String(error),
        ip: request.ip,
        operation: 'REGISTER'
      });
      throw error;
    }
  }

  // User login
  async login(
    request: FastifyRequest<{ Body: LoginRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const credentials = request.body;
      const result = await authService.login(credentials);

      logger.info('User login successful', {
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
      } as ApiResponse<LoginResponse>);

    } catch (error) {
      logger.warn('User login failed', {
        email: request.body.email,
        error: error instanceof Error ? error.message : String(error),
        ip: request.ip,
        operation: 'LOGIN'
      });
      throw error;
    }
  }

  // Token refresh
  async refreshToken(
    request: FastifyRequest<{ Body: RefreshToken }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { refreshToken } = request.body;
      const tokens = await authService.refreshToken(refreshToken);

      reply.status(200).send({
        success: true,
        data: tokens,
        message: 'Token renovado com sucesso'
      } as ApiResponse);

    } catch (error) {
      logger.warn('Token refresh failed', {
        error: error instanceof Error ? error.message : String(error),
        ip: request.ip,
        operation: 'REFRESH_TOKEN'
      });
      throw error;
    }
  }

  // User logout
  async logout(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      if (!request.sessionId) {
        return reply.status(400).send({
          success: false,
          message: 'Sessão não encontrada'
        });
      }

      await authService.logout(request.sessionId);

      logger.info('User logout successful', {
        userId: request.user?.id,
        sessionId: request.sessionId,
        ip: request.ip,
        operation: 'LOGOUT'
      });

      reply.status(200).send({
        success: true,
        message: 'Logout realizado com sucesso'
      } as ApiResponse);

    } catch (error) {
      logger.error('User logout failed', {
        userId: request.user?.id,
        sessionId: request.sessionId,
        error: error instanceof Error ? error.message : String(error),
        operation: 'LOGOUT'
      });
      throw error;
    }
  }

  // Logout from all devices
  async logoutAll(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      await authService.logoutAll(request.user.id);

      logger.info('User logout all successful', {
        userId: request.user.id,
        ip: request.ip,
        operation: 'LOGOUT_ALL'
      });

      reply.status(200).send({
        success: true,
        message: 'Logout realizado em todos os dispositivos'
      } as ApiResponse);

    } catch (error) {
      logger.error('User logout all failed', {
        userId: request.user?.id,
        error: error instanceof Error ? error.message : String(error),
        operation: 'LOGOUT_ALL'
      });
      throw error;
    }
  }

  // Get current user profile
  async getProfile(request: FastifyRequest, reply: FastifyReply): Promise<void> {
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
      } as ApiResponse<User>);

    } catch (error) {
      logger.error('Get profile failed', {
        userId: request.user?.id,
        error: error instanceof Error ? error.message : String(error),
        operation: 'GET_PROFILE'
      });
      throw error;
    }
  }

  // Update user profile
  async updateProfile(
    request: FastifyRequest<{ Body: UpdateProfile }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const updateData = request.body;
      const updatedUser = await authService.updateProfile(request.user.id, updateData);

      logger.info('Profile updated successfully', {
        userId: request.user.id,
        updatedFields: Object.keys(updateData),
        operation: 'UPDATE_PROFILE'
      });

      reply.status(200).send({
        success: true,
        data: updatedUser,
        message: 'Perfil atualizado com sucesso'
      } as ApiResponse<User>);

    } catch (error) {
      logger.error('Profile update failed', {
        userId: request.user?.id,
        error: error instanceof Error ? error.message : String(error),
        operation: 'UPDATE_PROFILE'
      });
      throw error;
    }
  }

  // Change password
  async changePassword(
    request: FastifyRequest<{ Body: ChangePassword }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      if (!request.user?.id) {
        return reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      const { currentPassword, newPassword } = request.body;
      await authService.changePassword(request.user.id, currentPassword, newPassword);

      logger.info('Password changed successfully', {
        userId: request.user.id,
        operation: 'CHANGE_PASSWORD'
      });

      reply.status(200).send({
        success: true,
        message: 'Senha alterada com sucesso'
      } as ApiResponse);

    } catch (error) {
      logger.warn('Password change failed', {
        userId: request.user?.id,
        error: error instanceof Error ? error.message : String(error),
        operation: 'CHANGE_PASSWORD'
      });
      throw error;
    }
  }

  // Request password reset
  async requestPasswordReset(
    request: FastifyRequest<{ Body: PasswordResetRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { email } = request.body;
      const token = await authService.generatePasswordResetToken(email);

      // TODO: Send email with reset link
      // await emailService.sendPasswordResetEmail(email, token);

      logger.info('Password reset requested', {
        email,
        ip: request.ip,
        operation: 'PASSWORD_RESET_REQUEST'
      });

      reply.status(200).send({
        success: true,
        message: 'Instruções para redefinir a senha foram enviadas para seu email'
      } as ApiResponse);

    } catch (error) {
      logger.warn('Password reset request failed', {
        email: request.body.email,
        error: error instanceof Error ? error.message : String(error),
        ip: request.ip,
        operation: 'PASSWORD_RESET_REQUEST'
      });

      // Always return success to prevent email enumeration
      reply.status(200).send({
        success: true,
        message: 'Instruções para redefinir a senha foram enviadas para seu email'
      } as ApiResponse);
    }
  }

  // Reset password
  async resetPassword(
    request: FastifyRequest<{ Body: PasswordReset }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { token, password } = request.body;
      await authService.resetPassword(token, password);

      logger.info('Password reset successful', {
        ip: request.ip,
        operation: 'PASSWORD_RESET'
      });

      reply.status(200).send({
        success: true,
        message: 'Senha redefinida com sucesso'
      } as ApiResponse);

    } catch (error) {
      logger.warn('Password reset failed', {
        error: error instanceof Error ? error.message : String(error),
        ip: request.ip,
        operation: 'PASSWORD_RESET'
      });
      throw error;
    }
  }

  // Verify email
  async verifyEmail(
    request: FastifyRequest<{ Body: EmailVerification }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const { token } = request.body;
      await authService.verifyEmail(token);

      logger.info('Email verification successful', {
        ip: request.ip,
        operation: 'EMAIL_VERIFICATION'
      });

      reply.status(200).send({
        success: true,
        message: 'Email verificado com sucesso'
      } as ApiResponse);

    } catch (error) {
      logger.warn('Email verification failed', {
        error: error instanceof Error ? error.message : String(error),
        ip: request.ip,
        operation: 'EMAIL_VERIFICATION'
      });
      throw error;
    }
  }

  // Resend email verification
  async resendEmailVerification(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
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

      const token = await authService.generateEmailVerificationToken(request.user.id);

      // TODO: Send verification email
      // await emailService.sendVerificationEmail(request.user.email, token);

      logger.info('Email verification resent', {
        userId: request.user.id,
        email: request.user.email,
        operation: 'RESEND_EMAIL_VERIFICATION'
      });

      reply.status(200).send({
        success: true,
        message: 'Email de verificação reenviado'
      } as ApiResponse);

    } catch (error) {
      logger.error('Resend email verification failed', {
        userId: request.user?.id,
        error: error instanceof Error ? error.message : String(error),
        operation: 'RESEND_EMAIL_VERIFICATION'
      });
      throw error;
    }
  }

  // Health check for auth service
  async healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      // Check database connectivity and auth service health
      const dbHealthy = await authService.healthCheck();

      reply.status(200).send({
        success: true,
        data: {
          service: 'auth',
          status: 'healthy',
          timestamp: new Date().toISOString(),
          database: dbHealthy ? 'connected' : 'disconnected'
        },
        message: 'Serviço de autenticação funcionando'
      } as ApiResponse);

    } catch (error) {
      reply.status(503).send({
        success: false,
        data: {
          service: 'auth',
          status: 'unhealthy',
          timestamp: new Date().toISOString(),
          error: error.message
        },
        message: 'Serviço de autenticação indisponível'
      } as ApiResponse);
    }
  }
}

export default new AuthController();