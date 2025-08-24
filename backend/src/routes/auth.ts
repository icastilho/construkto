import { FastifyInstance, FastifyPluginOptions, FastifyPluginCallback } from 'fastify';
import { authController } from '../controllers/auth';
import { 
  authenticate, 
  optionalAuth, 
  requireEmailVerification,
  validateSchema,
  authErrorHandler,
  authRateLimit
} from '../middleware/auth';
import {
  registerSchema,
  loginSchema,
  passwordResetRequestSchema,
  passwordResetSchema,
  emailVerificationSchema,
  refreshTokenSchema,
  updateProfileSchema,
  changePasswordSchema
} from '../types/auth';

// Authentication routes plugin
const authRoutes: FastifyPluginCallback = (
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
  done: (err?: Error) => void
) => {
  
  // Set error handler for auth routes
  fastify.setErrorHandler(authErrorHandler);

  // Rate limiting for different auth endpoints
  fastify.register(require('@fastify/rate-limit'), {
    ...authRateLimit.general,
    keyGenerator: (request) => request.ip
  });

  // Public routes (no authentication required)
  
  // Health check
  fastify.get('/health', {
    schema: {
      tags: ['Authentication'],
      summary: 'Auth service health check',
      description: 'Check if authentication service is running properly',
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                service: { type: 'string' },
                status: { type: 'string' },
                timestamp: { type: 'string' },
                database: { type: 'string' }
              }
            },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.healthCheck);

  // User registration with specific rate limiting
  fastify.register(async (fastify) => {
    await fastify.register(require('@fastify/rate-limit'), {
      ...authRateLimit.register,
      keyGenerator: (request) => request.ip
    });

    fastify.post('/register', {
      preHandler: [validateSchema(registerSchema)],
      schema: {
        tags: ['Authentication'],
        summary: 'User registration',
        description: 'Register a new user account',
        body: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { 
              type: 'string', 
              minLength: 2, 
              maxLength: 100,
              description: 'Full name of the user'
            },
            email: { 
              type: 'string', 
              format: 'email',
              maxLength: 100,
              description: 'Email address'
            },
            phone: { 
              type: 'string', 
              pattern: '^\\(\\d{2}\\)\\s\\d{4,5}-\\d{4}$',
              description: 'Phone number in format (xx) xxxxx-xxxx'
            },
            password: { 
              type: 'string', 
              minLength: 8, 
              maxLength: 100,
              description: 'Password with at least 8 characters, 1 uppercase, 1 lowercase, 1 number'
            }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: {
                type: 'object',
                properties: {
                  user: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      name: { type: 'string' },
                      email: { type: 'string' },
                      phone: { type: 'string' },
                      emailVerified: { type: 'boolean' },
                      createdAt: { type: 'string' },
                      updatedAt: { type: 'string' }
                    }
                  },
                  tokens: {
                    type: 'object',
                    properties: {
                      accessToken: { type: 'string' },
                      refreshToken: { type: 'string' },
                      expiresIn: { type: 'number' }
                    }
                  }
                }
              },
              message: { type: 'string' }
            }
          }
        }
      }
    }, authController.register);
  });

  // User login with specific rate limiting
  fastify.register(async (fastify) => {
    await fastify.register(require('@fastify/rate-limit'), {
      ...authRateLimit.login,
      keyGenerator: (request) => request.ip
    });

    fastify.post('/login', {
      preHandler: [validateSchema(loginSchema)],
      schema: {
        tags: ['Authentication'],
        summary: 'User login',
        description: 'Authenticate user and return access tokens',
        body: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { 
              type: 'string', 
              format: 'email',
              description: 'User email address'
            },
            password: { 
              type: 'string',
              description: 'User password'
            }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: {
                type: 'object',
                properties: {
                  user: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      name: { type: 'string' },
                      email: { type: 'string' },
                      phone: { type: 'string' },
                      emailVerified: { type: 'boolean' },
                      createdAt: { type: 'string' },
                      updatedAt: { type: 'string' }
                    }
                  },
                  tokens: {
                    type: 'object',
                    properties: {
                      accessToken: { type: 'string' },
                      refreshToken: { type: 'string' },
                      expiresIn: { type: 'number' }
                    }
                  }
                }
              },
              message: { type: 'string' }
            }
          }
        }
      }
    }, authController.login);
  });

  // Token refresh
  fastify.post('/refresh-token', {
    preHandler: [validateSchema(refreshTokenSchema)],
    schema: {
      tags: ['Authentication'],
      summary: 'Refresh access token',
      description: 'Generate new access token using refresh token',
      body: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { 
            type: 'string',
            description: 'Valid refresh token'
          }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                accessToken: { type: 'string' },
                refreshToken: { type: 'string' },
                expiresIn: { type: 'number' }
              }
            },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.refreshToken);

  // Password reset request with specific rate limiting
  fastify.register(async (fastify) => {
    await fastify.register(require('@fastify/rate-limit'), {
      ...authRateLimit.passwordReset,
      keyGenerator: (request) => request.ip
    });

    fastify.post('/request-password-reset', {
      preHandler: [validateSchema(passwordResetRequestSchema)],
      schema: {
        tags: ['Authentication'],
        summary: 'Request password reset',
        description: 'Send password reset email to user',
        body: {
          type: 'object',
          required: ['email'],
          properties: {
            email: { 
              type: 'string', 
              format: 'email',
              description: 'Email address to send reset instructions'
            }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              message: { type: 'string' }
            }
          }
        }
      }
    }, authController.requestPasswordReset);
  });

  // Password reset
  fastify.post('/reset-password', {
    preHandler: [validateSchema(passwordResetSchema)],
    schema: {
      tags: ['Authentication'],
      summary: 'Reset password',
      description: 'Reset user password using reset token',
      body: {
        type: 'object',
        required: ['token', 'password'],
        properties: {
          token: { 
            type: 'string',
            description: 'Password reset token from email'
          },
          password: { 
            type: 'string', 
            minLength: 8, 
            maxLength: 100,
            description: 'New password'
          }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.resetPassword);

  // Email verification
  fastify.post('/verify-email', {
    preHandler: [validateSchema(emailVerificationSchema)],
    schema: {
      tags: ['Authentication'],
      summary: 'Verify email address',
      description: 'Verify user email using verification token',
      body: {
        type: 'object',
        required: ['token'],
        properties: {
          token: { 
            type: 'string',
            description: 'Email verification token'
          }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.verifyEmail);

  // Protected routes (authentication required)

  // Get current user profile
  fastify.get('/profile', {
    preHandler: [authenticate],
    schema: {
      tags: ['Authentication'],
      summary: 'Get user profile',
      description: 'Get current authenticated user profile',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                email: { type: 'string' },
                phone: { type: 'string' },
                emailVerified: { type: 'boolean' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.getProfile);

  // Update user profile
  fastify.put('/profile', {
    preHandler: [authenticate, validateSchema(updateProfileSchema)],
    schema: {
      tags: ['Authentication'],
      summary: 'Update user profile',
      description: 'Update current user profile information',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        properties: {
          name: { 
            type: 'string', 
            minLength: 2, 
            maxLength: 100,
            description: 'Full name'
          },
          phone: { 
            type: 'string', 
            pattern: '^\\(\\d{2}\\)\\s\\d{4,5}-\\d{4}$',
            description: 'Phone number'
          }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                email: { type: 'string' },
                phone: { type: 'string' },
                emailVerified: { type: 'boolean' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.updateProfile);

  // Change password
  fastify.post('/change-password', {
    preHandler: [authenticate, validateSchema(changePasswordSchema)],
    schema: {
      tags: ['Authentication'],
      summary: 'Change password',
      description: 'Change user password',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['currentPassword', 'newPassword'],
        properties: {
          currentPassword: { 
            type: 'string',
            description: 'Current password'
          },
          newPassword: { 
            type: 'string', 
            minLength: 8, 
            maxLength: 100,
            description: 'New password'
          }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.changePassword);

  // Resend email verification
  fastify.post('/resend-verification', {
    preHandler: [authenticate],
    schema: {
      tags: ['Authentication'],
      summary: 'Resend email verification',
      description: 'Resend email verification link',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.resendEmailVerification);

  // Logout from current device
  fastify.post('/logout', {
    preHandler: [authenticate],
    schema: {
      tags: ['Authentication'],
      summary: 'Logout user',
      description: 'Logout user from current device',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.logout);

  // Logout from all devices
  fastify.post('/logout-all', {
    preHandler: [authenticate],
    schema: {
      tags: ['Authentication'],
      summary: 'Logout from all devices',
      description: 'Logout user from all devices',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, authController.logoutAll);

  done();
};

export default authRoutes;