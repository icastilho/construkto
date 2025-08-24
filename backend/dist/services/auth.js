"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const environment_1 = require("../config/environment");
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
class AuthService {
    constructor() {
        this.pool = database_1.pool;
    }
    // User registration
    async register(userData) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Check if user already exists
            const existingUser = await client.query('SELECT id FROM users WHERE email = $1', [userData.email]);
            if (existingUser.rows.length > 0) {
                throw new Error('Email já está em uso');
            }
            // Hash password
            const hashedPassword = await bcryptjs_1.default.hash(userData.password, environment_1.config.auth.bcryptRounds);
            // Create user
            const userResult = await client.query(`
        INSERT INTO users (name, email, phone, password_hash)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, phone, email_verified, created_at, updated_at
      `, [userData.name, userData.email, userData.phone || null, hashedPassword]);
            const user = userResult.rows[0];
            // Generate email verification token
            const verificationToken = await this.generateEmailVerificationTokenPrivate(user.id, client);
            // Generate auth tokens
            const tokens = await this.generateTokens(user);
            // Create session
            await this.createSession(user.id, tokens.accessToken, tokens.refreshToken, client);
            await client.query('COMMIT');
            logger_1.authLogger.info('User registered successfully', {
                userId: user.id,
                email: user.email,
                operation: 'REGISTER'
            });
            return {
                user,
                tokens,
                message: 'Usuário criado com sucesso! Verifique seu email para ativar a conta.'
            };
        }
        catch (error) {
            await client.query('ROLLBACK');
            logger_1.authLogger.error('User registration failed', {
                email: userData.email,
                error: error.message,
                operation: 'REGISTER'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // User login
    async login(credentials) {
        try {
            // Get user by email
            const userResult = await this.pool.query(`
        SELECT id, name, email, phone, password_hash, email_verified, created_at, updated_at
        FROM users 
        WHERE email = $1
      `, [credentials.email]);
            if (userResult.rows.length === 0) {
                throw new Error('Credenciais inválidas');
            }
            const userData = userResult.rows[0];
            // Verify password
            const isValidPassword = await bcryptjs_1.default.compare(credentials.password, userData.password_hash);
            if (!isValidPassword) {
                throw new Error('Credenciais inválidas');
            }
            const user = {
                id: userData.id,
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                emailVerified: userData.email_verified,
                createdAt: userData.created_at,
                updatedAt: userData.updated_at
            };
            // Generate auth tokens
            const tokens = await this.generateTokens(user);
            // Create session
            await this.createSession(user.id, tokens.accessToken, tokens.refreshToken);
            logger_1.authLogger.info('User logged in successfully', {
                userId: user.id,
                email: user.email,
                operation: 'LOGIN'
            });
            return {
                user,
                tokens
            };
        }
        catch (error) {
            logger_1.authLogger.warn('Login attempt failed', {
                email: credentials.email,
                error: error.message,
                operation: 'LOGIN'
            });
            throw error;
        }
    }
    // Generate JWT tokens
    async generateTokens(user) {
        const payload = {
            userId: user.id,
            email: user.email,
            name: user.name
        };
        const accessToken = jsonwebtoken_1.default.sign(payload, environment_1.config.auth.jwtSecret, {
            expiresIn: environment_1.config.auth.jwtExpiresIn,
            issuer: environment_1.config.app.name,
            audience: 'construkto-users'
        });
        const refreshToken = jsonwebtoken_1.default.sign(payload, environment_1.config.auth.jwtRefreshSecret, {
            expiresIn: environment_1.config.auth.jwtRefreshExpiresIn,
            issuer: environment_1.config.app.name,
            audience: 'construkto-users'
        });
        // Calculate expiration time
        const decoded = jsonwebtoken_1.default.decode(accessToken);
        const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
        return {
            accessToken,
            refreshToken,
            expiresIn
        };
    }
    // Create user session
    async createSession(userId, accessToken, refreshToken, client) {
        const db = client || this.pool;
        const tokenHash = crypto_1.default.createHash('sha256').update(accessToken).digest('hex');
        const refreshTokenHash = crypto_1.default.createHash('sha256').update(refreshToken).digest('hex');
        // Calculate expiration from JWT
        const decoded = jsonwebtoken_1.default.decode(accessToken);
        const expiresAt = new Date(decoded.exp * 1000);
        const sessionResult = await db.query(`
      INSERT INTO user_sessions (user_id, token_hash, refresh_token_hash, expires_at)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `, [userId, tokenHash, refreshTokenHash, expiresAt]);
        return sessionResult.rows[0].id;
    }
    // Verify JWT token
    async verifyToken(token) {
        try {
            // Verify JWT
            const decoded = jsonwebtoken_1.default.verify(token, environment_1.config.auth.jwtSecret);
            // Get token hash
            const tokenHash = crypto_1.default.createHash('sha256').update(token).digest('hex');
            // Check session exists and is valid
            const sessionResult = await this.pool.query(`
        SELECT s.id as session_id, u.id, u.name, u.email, u.phone, u.email_verified, u.created_at, u.updated_at
        FROM user_sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = $1 AND s.expires_at > NOW()
      `, [tokenHash]);
            if (sessionResult.rows.length === 0) {
                throw new Error('Sessão inválida ou expirada');
            }
            const userData = sessionResult.rows[0];
            // Update last used timestamp
            await this.pool.query('UPDATE user_sessions SET last_used_at = NOW() WHERE id = $1', [userData.session_id]);
            const user = {
                id: userData.id,
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                emailVerified: userData.email_verified,
                createdAt: userData.created_at,
                updatedAt: userData.updated_at
            };
            return {
                user,
                sessionId: userData.session_id
            };
        }
        catch (error) {
            if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                throw new Error('Token inválido');
            }
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                throw new Error('Token expirado');
            }
            throw error;
        }
    }
    // Refresh access token
    async refreshToken(refreshToken) {
        try {
            // Verify refresh token
            const decoded = jsonwebtoken_1.default.verify(refreshToken, environment_1.config.auth.jwtRefreshSecret);
            // Get refresh token hash
            const refreshTokenHash = crypto_1.default.createHash('sha256').update(refreshToken).digest('hex');
            // Check session exists
            const sessionResult = await this.pool.query(`
        SELECT s.id, u.id as user_id, u.name, u.email, u.phone, u.email_verified, u.created_at, u.updated_at
        FROM user_sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.refresh_token_hash = $1
      `, [refreshTokenHash]);
            if (sessionResult.rows.length === 0) {
                throw new Error('Refresh token inválido');
            }
            const userData = sessionResult.rows[0];
            const user = {
                id: userData.user_id,
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                emailVerified: userData.email_verified,
                createdAt: userData.created_at,
                updatedAt: userData.updated_at
            };
            // Generate new tokens
            const tokens = await this.generateTokens(user);
            // Update session with new token hashes
            const newTokenHash = crypto_1.default.createHash('sha256').update(tokens.accessToken).digest('hex');
            const newRefreshTokenHash = crypto_1.default.createHash('sha256').update(tokens.refreshToken).digest('hex');
            const newDecoded = jsonwebtoken_1.default.decode(tokens.accessToken);
            const newExpiresAt = new Date(newDecoded.exp * 1000);
            await this.pool.query(`
        UPDATE user_sessions 
        SET token_hash = $1, refresh_token_hash = $2, expires_at = $3, last_used_at = NOW()
        WHERE id = $4
      `, [newTokenHash, newRefreshTokenHash, newExpiresAt, userData.id]);
            logger_1.authLogger.info('Token refreshed successfully', {
                userId: user.id,
                sessionId: userData.id,
                operation: 'REFRESH_TOKEN'
            });
            return tokens;
        }
        catch (error) {
            logger_1.authLogger.warn('Token refresh failed', {
                error: error.message,
                operation: 'REFRESH_TOKEN'
            });
            throw new Error('Refresh token inválido ou expirado');
        }
    }
    // Logout user
    async logout(sessionId) {
        try {
            await this.pool.query('DELETE FROM user_sessions WHERE id = $1', [sessionId]);
            logger_1.authLogger.info('User logged out successfully', {
                sessionId,
                operation: 'LOGOUT'
            });
        }
        catch (error) {
            logger_1.authLogger.error('Logout failed', {
                sessionId,
                error: error.message,
                operation: 'LOGOUT'
            });
            throw error;
        }
    }
    // Logout from all devices
    async logoutAll(userId) {
        try {
            await this.pool.query('DELETE FROM user_sessions WHERE user_id = $1', [userId]);
            logger_1.authLogger.info('User logged out from all devices', {
                userId,
                operation: 'LOGOUT_ALL'
            });
        }
        catch (error) {
            logger_1.authLogger.error('Logout all failed', {
                userId,
                error: error.message,
                operation: 'LOGOUT_ALL'
            });
            throw error;
        }
    }
    // Generate password reset token
    async generatePasswordResetToken(email) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Check if user exists
            const userResult = await client.query('SELECT id FROM users WHERE email = $1', [email]);
            if (userResult.rows.length === 0) {
                throw new Error('Usuário não encontrado');
            }
            const userId = userResult.rows[0].id;
            // Generate secure token
            const token = crypto_1.default.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
            // Invalidate existing tokens
            await client.query('UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1 AND used = FALSE', [userId]);
            // Create new token
            await client.query(`
        INSERT INTO password_reset_tokens (user_id, token, expires_at)
        VALUES ($1, $2, $3)
      `, [userId, token, expiresAt]);
            await client.query('COMMIT');
            logger_1.authLogger.info('Password reset token generated', {
                userId,
                email,
                operation: 'PASSWORD_RESET_TOKEN'
            });
            return token;
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Reset password
    async resetPassword(token, newPassword) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Find valid token
            const tokenResult = await client.query(`
        SELECT user_id FROM password_reset_tokens 
        WHERE token = $1 AND expires_at > NOW() AND used = FALSE
      `, [token]);
            if (tokenResult.rows.length === 0) {
                throw new Error('Token inválido ou expirado');
            }
            const userId = tokenResult.rows[0].user_id;
            // Hash new password
            const hashedPassword = await bcryptjs_1.default.hash(newPassword, environment_1.config.auth.bcryptRounds);
            // Update password
            await client.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [hashedPassword, userId]);
            // Mark token as used
            await client.query('UPDATE password_reset_tokens SET used = TRUE WHERE token = $1', [token]);
            // Invalidate all user sessions
            await client.query('DELETE FROM user_sessions WHERE user_id = $1', [userId]);
            await client.query('COMMIT');
            logger_1.authLogger.info('Password reset successfully', {
                userId,
                operation: 'PASSWORD_RESET'
            });
        }
        catch (error) {
            await client.query('ROLLBACK');
            logger_1.authLogger.error('Password reset failed', {
                error: error.message,
                operation: 'PASSWORD_RESET'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Generate email verification token (renamed to avoid duplicate)
    async generateEmailVerificationTokenPrivate(userId, client) {
        const db = client || this.pool;
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        // Invalidate existing tokens
        await db.query('UPDATE email_verification_tokens SET used = TRUE WHERE user_id = $1 AND used = FALSE', [userId]);
        // Create new token
        await db.query(`
      INSERT INTO email_verification_tokens (user_id, token, expires_at)
      VALUES ($1, $2, $3)
    `, [userId, token, expiresAt]);
        return token;
    }
    // Verify email
    async verifyEmail(token) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Find valid token
            const tokenResult = await client.query(`
        SELECT user_id FROM email_verification_tokens 
        WHERE token = $1 AND expires_at > NOW() AND used = FALSE
      `, [token]);
            if (tokenResult.rows.length === 0) {
                throw new Error('Token de verificação inválido ou expirado');
            }
            const userId = tokenResult.rows[0].user_id;
            // Update user email_verified status
            await client.query('UPDATE users SET email_verified = TRUE, updated_at = NOW() WHERE id = $1', [userId]);
            // Mark token as used
            await client.query('UPDATE email_verification_tokens SET used = TRUE WHERE token = $1', [token]);
            await client.query('COMMIT');
            logger_1.authLogger.info('Email verified successfully', {
                userId,
                operation: 'EMAIL_VERIFICATION'
            });
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Get user by ID
    async getUserById(userId) {
        try {
            const result = await this.pool.query(`
        SELECT id, name, email, phone, email_verified, created_at, updated_at
        FROM users WHERE id = $1
      `, [userId]);
            if (result.rows.length === 0) {
                return null;
            }
            return result.rows[0];
        }
        catch (error) {
            logger_1.logger.error('Error fetching user by ID', { userId, error: error.message });
            throw error;
        }
    }
    // Update user profile
    async updateProfile(userId, updateData) {
        try {
            const fields = [];
            const values = [];
            let paramCount = 1;
            if (updateData.name) {
                fields.push(`name = $${paramCount}`);
                values.push(updateData.name);
                paramCount++;
            }
            if (updateData.phone !== undefined) {
                fields.push(`phone = $${paramCount}`);
                values.push(updateData.phone);
                paramCount++;
            }
            if (fields.length === 0) {
                throw new Error('Nenhum campo para atualizar');
            }
            fields.push(`updated_at = NOW()`);
            values.push(userId);
            const query = `
        UPDATE users 
        SET ${fields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING id, name, email, phone, email_verified, created_at, updated_at
      `;
            const result = await this.pool.query(query, values);
            if (result.rows.length === 0) {
                throw new Error('Usuário não encontrado');
            }
            logger_1.authLogger.info('Profile updated successfully', {
                userId,
                updatedFields: Object.keys(updateData),
                operation: 'UPDATE_PROFILE'
            });
            return result.rows[0];
        }
        catch (error) {
            logger_1.authLogger.error('Profile update failed', {
                userId,
                error: error.message,
                operation: 'UPDATE_PROFILE'
            });
            throw error;
        }
    }
    // Change password
    async changePassword(userId, currentPassword, newPassword) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            // Get current password hash
            const userResult = await client.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
            if (userResult.rows.length === 0) {
                throw new Error('Usuário não encontrado');
            }
            // Verify current password
            const isValidPassword = await bcryptjs_1.default.compare(currentPassword, userResult.rows[0].password_hash);
            if (!isValidPassword) {
                throw new Error('Senha atual incorreta');
            }
            // Hash new password
            const hashedPassword = await bcryptjs_1.default.hash(newPassword, environment_1.config.auth.bcryptRounds);
            // Update password
            await client.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [hashedPassword, userId]);
            // Invalidate all sessions except current one
            await client.query('DELETE FROM user_sessions WHERE user_id = $1', [userId]);
            await client.query('COMMIT');
            logger_1.authLogger.info('Password changed successfully', {
                userId,
                operation: 'CHANGE_PASSWORD'
            });
        }
        catch (error) {
            await client.query('ROLLBACK');
            logger_1.authLogger.error('Password change failed', {
                userId,
                error: error.message,
                operation: 'CHANGE_PASSWORD'
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Generate email verification token (public method)
    async generateEmailVerificationToken(userId) {
        return this.generateEmailVerificationTokenPrivate(userId);
    }
    // Health check
    async healthCheck() {
        try {
            await this.pool.query('SELECT 1');
            return true;
        }
        catch (error) {
            logger_1.logger.error('Auth service health check failed', error);
            return false;
        }
    }
    // Clean expired sessions
    async cleanExpiredSessions() {
        try {
            const result = await this.pool.query('DELETE FROM user_sessions WHERE expires_at < NOW()');
            logger_1.authLogger.info('Expired sessions cleaned', {
                deletedCount: result.rowCount,
                operation: 'CLEANUP_SESSIONS'
            });
            return result.rowCount || 0;
        }
        catch (error) {
            logger_1.authLogger.error('Failed to clean expired sessions', {
                error: error.message,
                operation: 'CLEANUP_SESSIONS'
            });
            throw error;
        }
    }
}
exports.default = new AuthService();
//# sourceMappingURL=auth.js.map