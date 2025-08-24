export interface EncryptionConfig {
    algorithm: string;
    keyLength: number;
    ivLength: number;
    saltLength: number;
    tagLength: number;
    iterations: number;
}
export interface EncryptedData {
    data: string;
    iv: string;
    tag: string;
    salt?: string;
    algorithm: string;
}
export declare class PersonalDataEncryption {
    private static masterKey;
    private static config;
    static initialize(masterKeyHex?: string): void;
    static encryptPersonalData(data: string, userId?: string): EncryptedData;
    static decryptPersonalData(encryptedData: EncryptedData, userId?: string): string;
    static encryptWithPassword(data: string, password: string): EncryptedData;
    static decryptWithPassword(encryptedData: EncryptedData, password: string): string;
}
export declare class PasswordSecurity {
    private static readonly saltRounds;
    private static readonly maxLength;
    private static readonly minLength;
    static hashPassword(password: string): Promise<string>;
    static verifyPassword(password: string, hash: string): Promise<boolean>;
    static generateSecurePassword(length?: number): string;
    static checkPasswordStrength(password: string): {
        score: number;
        feedback: string[];
        isStrong: boolean;
    };
}
export declare class FieldEncryption {
    static encryptField(value: string, fieldType: 'email' | 'phone' | 'document' | 'address' | 'name'): string;
    static decryptField(encryptedValue: string): string;
    static encryptProfile(profile: Record<string, any>): Record<string, any>;
    static decryptProfile(encryptedProfile: Record<string, any>): Record<string, any>;
}
export declare class SecurityUtils {
    static generateSecureToken(length?: number): string;
    static generateTOTPSecret(): string;
    static generateSessionId(): string;
    static createHMAC(data: string, secret: string): string;
    static verifyHMAC(data: string, signature: string, secret: string): boolean;
    static hashForIndex(value: string): string;
    static generateApiKey(): string;
    static generateWebhookSignature(payload: string, secret: string): string;
}
//# sourceMappingURL=encryption.d.ts.map