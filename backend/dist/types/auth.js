"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePasswordSchema = exports.updateProfileSchema = exports.refreshTokenSchema = exports.emailVerificationSchema = exports.passwordResetSchema = exports.passwordResetRequestSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// User registration schema
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string()
        .min(2, 'Nome deve ter pelo menos 2 caracteres')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .regex(/^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/, 'Nome deve conter apenas letras e espaços'),
    email: zod_1.z.string()
        .email('Email inválido')
        .max(100, 'Email deve ter no máximo 100 caracteres')
        .toLowerCase(),
    phone: zod_1.z.string()
        .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (xx) xxxxx-xxxx')
        .optional(),
    password: zod_1.z.string()
        .min(8, 'Senha deve ter pelo menos 8 caracteres')
        .max(100, 'Senha deve ter no máximo 100 caracteres')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Senha deve conter pelo menos uma letra minúscula, uma maiúscula e um número'),
});
// User login schema
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string()
        .email('Email inválido')
        .toLowerCase(),
    password: zod_1.z.string()
        .min(1, 'Senha é obrigatória'),
});
// Password reset request schema
exports.passwordResetRequestSchema = zod_1.z.object({
    email: zod_1.z.string()
        .email('Email inválido')
        .toLowerCase(),
});
// Password reset schema
exports.passwordResetSchema = zod_1.z.object({
    token: zod_1.z.string()
        .min(1, 'Token é obrigatório'),
    password: zod_1.z.string()
        .min(8, 'Senha deve ter pelo menos 8 caracteres')
        .max(100, 'Senha deve ter no máximo 100 caracteres')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Senha deve conter pelo menos uma letra minúscula, uma maiúscula e um número'),
});
// Email verification schema
exports.emailVerificationSchema = zod_1.z.object({
    token: zod_1.z.string()
        .min(1, 'Token é obrigatório'),
});
// Token refresh schema
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string()
        .min(1, 'Refresh token é obrigatório'),
});
// User profile update schema
exports.updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string()
        .min(2, 'Nome deve ter pelo menos 2 caracteres')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .regex(/^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/, 'Nome deve conter apenas letras e espaços')
        .optional(),
    phone: zod_1.z.string()
        .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (xx) xxxxx-xxxx')
        .optional(),
});
// Change password schema
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string()
        .min(1, 'Senha atual é obrigatória'),
    newPassword: zod_1.z.string()
        .min(8, 'Nova senha deve ter pelo menos 8 caracteres')
        .max(100, 'Nova senha deve ter no máximo 100 caracteres')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Nova senha deve conter pelo menos uma letra minúscula, uma maiúscula e um número'),
});
//# sourceMappingURL=auth.js.map