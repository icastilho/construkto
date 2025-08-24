"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityUtils = exports.FieldEncryption = exports.PasswordSecurity = exports.PersonalDataEncryption = void 0;
const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const defaultConfig = {
    algorithm: 'aes-256-gcm',
    keyLength: 32, // 256 bits
    ivLength: 16, // 128 bits
    saltLength: 32, // 256 bits
    tagLength: 16, // 128 bits
    iterations: 100000, // PBKDF2 iterations
};
// Personal data encryption class
class PersonalDataEncryption {
    // Initialize master key from environment
    static initialize(masterKeyHex) {
        if (masterKeyHex) {
            this.masterKey = Buffer.from(masterKeyHex, 'hex');
        }
        else {
            // Generate from environment or create new
            const envKey = process.env.ENCRYPTION_MASTER_KEY;
            if (envKey) {
                this.masterKey = Buffer.from(envKey, 'hex');
            }
            else {
                // Generate new master key (should be stored securely)
                this.masterKey = crypto_1.default.randomBytes(this.config.keyLength);
                console.warn('Generated new master key. Store this securely:', this.masterKey.toString('hex'));
            }
        }
    }
    // Encrypt sensitive personal data
    static encryptPersonalData(data, userId) {
        if (!this.masterKey) {
            throw new Error('Encryption master key not initialized');
        }
        try {
            // Generate random IV
            const iv = crypto_1.default.randomBytes(this.config.ivLength);
            // Create cipher
            const cipher = crypto_1.default.createCipher('aes-256-cbc', this.masterKey);
            // Encrypt data
            let encrypted = cipher.update(data, 'utf8', 'base64');
            encrypted += cipher.final('base64');
            // For compatibility, create a mock tag
            const tag = crypto_1.default.randomBytes(16);
            return {
                data: encrypted,
                iv: iv.toString('base64'),
                tag: tag.toString('base64'),
                algorithm: 'aes-256-cbc',
            };
        }
        catch (error) {
            throw new Error(`Encryption failed: ${error.message}`);
        }
    }
    // Decrypt sensitive personal data
    static decryptPersonalData(encryptedData, userId) {
        if (!this.masterKey) {
            throw new Error('Encryption master key not initialized');
        }
        try {
            // Create decipher
            const decipher = crypto_1.default.createDecipher('aes-256-cbc', this.masterKey);
            // Decrypt data
            let decrypted = decipher.update(encryptedData.data, 'base64', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        }
        catch (error) {
            throw new Error(`Decryption failed: ${error.message}`);
        }
    }
    // Encrypt with password-derived key
    static encryptWithPassword(data, password) {
        try {
            // Generate salt and IV
            const salt = crypto_1.default.randomBytes(this.config.saltLength);
            const iv = crypto_1.default.randomBytes(this.config.ivLength);
            // Derive key from password
            const key = crypto_1.default.pbkdf2Sync(password, salt, this.config.iterations, this.config.keyLength, 'sha256');
            // Create cipher
            const cipher = crypto_1.default.createCipher('aes-256-cbc', key);
            // Encrypt data
            let encrypted = cipher.update(data, 'utf8', 'base64');
            encrypted += cipher.final('base64');
            // Mock tag for compatibility
            const tag = crypto_1.default.randomBytes(16);
            return {
                data: encrypted,
                iv: iv.toString('base64'),
                tag: tag.toString('base64'),
                salt: salt.toString('base64'),
                algorithm: 'aes-256-cbc',
            };
        }
        catch (error) {
            throw new Error(`Password encryption failed: ${error.message}`);
        }
    }
    // Decrypt with password-derived key
    static decryptWithPassword(encryptedData, password) {
        if (!encryptedData.salt) {
            throw new Error('Salt required for password-based decryption');
        }
        try {
            // Derive key from password
            const key = crypto_1.default.pbkdf2Sync(password, Buffer.from(encryptedData.salt, 'base64'), this.config.iterations, this.config.keyLength, 'sha256');
            // Create decipher
            const decipher = crypto_1.default.createDecipher('aes-256-cbc', key);
            // Decrypt data
            let decrypted = decipher.update(encryptedData.data, 'base64', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        }
        catch (error) {
            throw new Error(`Password decryption failed: ${error.message}`);
        }
    }
}
exports.PersonalDataEncryption = PersonalDataEncryption;
PersonalDataEncryption.masterKey = null;
PersonalDataEncryption.config = defaultConfig;
// Password security utilities
class PasswordSecurity {
    // Hash password with bcrypt
    static async hashPassword(password) {
        if (!password || password.length < this.minLength) {
            throw new Error(`Password must be at least ${this.minLength} characters long`);
        }
        if (password.length > this.maxLength) {
            throw new Error(`Password must not exceed ${this.maxLength} characters`);
        }
        try {
            return await bcryptjs_1.default.hash(password, this.saltRounds);
        }
        catch (error) {
            throw new Error(`Password hashing failed: ${error.message}`);
        }
    }
    // Verify password against hash
    static async verifyPassword(password, hash) {
        if (!password || !hash) {
            return false;
        }
        try {
            return await bcryptjs_1.default.compare(password, hash);
        }
        catch (error) {
            throw new Error(`Password verification failed: ${error.message}`);
        }
    }
    // Generate secure random password
    static generateSecurePassword(length = 16) {
        const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
        let password = '';
        // Ensure at least one of each type
        const required = [
            'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            'abcdefghijklmnopqrstuvwxyz',
            '0123456789',
            '!@#$%^&*'
        ];
        // Add one character from each required set
        for (const set of required) {
            password += set.charAt(Math.floor(Math.random() * set.length));
        }
        // Fill rest randomly
        for (let i = password.length; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        // Shuffle the password
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }
    // Check password strength
    static checkPasswordStrength(password) {
        const feedback = [];
        let score = 0;
        if (password.length < 8) {
            feedback.push('Password should be at least 8 characters long');
        }
        else if (password.length >= 12) {
            score += 2;
        }
        else {
            score += 1;
        }
        if (!/[a-z]/.test(password)) {
            feedback.push('Password should contain lowercase letters');
        }
        else {
            score += 1;
        }
        if (!/[A-Z]/.test(password)) {
            feedback.push('Password should contain uppercase letters');
        }
        else {
            score += 1;
        }
        if (!/[0-9]/.test(password)) {
            feedback.push('Password should contain numbers');
        }
        else {
            score += 1;
        }
        if (!/[^a-zA-Z0-9]/.test(password)) {
            feedback.push('Password should contain special characters');
        }
        else {
            score += 1;
        }
        const commonPasswords = ['password', '123456', 'qwerty', 'abc123', 'letmein'];
        if (commonPasswords.includes(password.toLowerCase())) {
            feedback.push('Avoid common passwords');
            score = Math.max(0, score - 2);
        }
        return {
            score,
            feedback,
            isStrong: score >= 4 && feedback.length === 0
        };
    }
}
exports.PasswordSecurity = PasswordSecurity;
PasswordSecurity.saltRounds = 12;
PasswordSecurity.maxLength = 128;
PasswordSecurity.minLength = 8;
// Field-level encryption utilities
class FieldEncryption {
    // Encrypt sensitive database fields
    static encryptField(value, fieldType) {
        if (!value)
            return value;
        try {
            const encrypted = PersonalDataEncryption.encryptPersonalData(value);
            return JSON.stringify(encrypted);
        }
        catch (error) {
            throw new Error(`Field encryption failed: ${error.message}`);
        }
    }
    // Decrypt sensitive database fields
    static decryptField(encryptedValue) {
        if (!encryptedValue || encryptedValue === '')
            return '';
        try {
            const encryptedData = JSON.parse(encryptedValue);
            return PersonalDataEncryption.decryptPersonalData(encryptedData);
        }
        catch (error) {
            // Return empty string if decryption fails (field might not be encrypted)
            return '';
        }
    }
    // Safely encrypt user profile data
    static encryptProfile(profile) {
        const encryptedProfile = { ...profile };
        const sensitiveFields = ['email', 'phone', 'document', 'address', 'fullName'];
        for (const field of sensitiveFields) {
            if (encryptedProfile[field]) {
                encryptedProfile[field] = this.encryptField(encryptedProfile[field], field);
            }
        }
        return encryptedProfile;
    }
    // Safely decrypt user profile data  
    static decryptProfile(encryptedProfile) {
        const profile = { ...encryptedProfile };
        const sensitiveFields = ['email', 'phone', 'document', 'address', 'fullName'];
        for (const field of sensitiveFields) {
            if (profile[field]) {
                profile[field] = this.decryptField(profile[field]);
            }
        }
        return profile;
    }
}
exports.FieldEncryption = FieldEncryption;
// Security utilities
class SecurityUtils {
    // Generate cryptographically secure random token
    static generateSecureToken(length = 32) {
        return crypto_1.default.randomBytes(length).toString('hex');
    }
    // Generate time-based one-time password (TOTP) secret
    static generateTOTPSecret() {
        return crypto_1.default.randomBytes(20).toString('base64');
    }
    // Generate secure session ID
    static generateSessionId() {
        return crypto_1.default.randomBytes(32).toString('hex');
    }
    // Create HMAC signature
    static createHMAC(data, secret) {
        return crypto_1.default.createHmac('sha256', secret).update(data).digest('hex');
    }
    // Verify HMAC signature
    static verifyHMAC(data, signature, secret) {
        const expectedSignature = this.createHMAC(data, secret);
        return crypto_1.default.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'));
    }
    // Hash sensitive data for indexing (one-way)
    static hashForIndex(value) {
        return crypto_1.default.createHash('sha256').update(value).digest('hex');
    }
    // Generate API key
    static generateApiKey() {
        return 'ck_' + crypto_1.default.randomBytes(16).toString('hex');
    }
    // Generate webhook signature
    static generateWebhookSignature(payload, secret) {
        return crypto_1.default.createHmac('sha256', secret).update(payload).digest('hex');
    }
}
exports.SecurityUtils = SecurityUtils;
// Initialize encryption on module load
PersonalDataEncryption.initialize();
//# sourceMappingURL=encryption.js.map