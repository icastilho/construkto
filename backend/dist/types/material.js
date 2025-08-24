"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_MATERIAL_CATEGORIES = exports.MATERIAL_STATUS_COLORS = exports.MATERIAL_STATUS_LABELS = exports.COMMON_MATERIALS = exports.ocrMaterialSchema = exports.bulkMaterialUpdateSchema = exports.materialQuerySchema = exports.updateMaterialSchema = exports.createMaterialSchema = void 0;
const zod_1 = require("zod");
// Material creation schema
exports.createMaterialSchema = zod_1.z.object({
    projectId: zod_1.z.string().uuid('ID do projeto inválido'),
    phaseId: zod_1.z.string().uuid('ID da fase inválido').optional(),
    name: zod_1.z.string()
        .min(2, 'Nome do material deve ter pelo menos 2 caracteres')
        .max(200, 'Nome do material deve ter no máximo 200 caracteres'),
    category: zod_1.z.string()
        .min(1, 'Categoria é obrigatória')
        .max(50, 'Categoria deve ter no máximo 50 caracteres'),
    quantity: zod_1.z.number()
        .positive('Quantidade deve ser um valor positivo')
        .max(999999, 'Quantidade muito alta'),
    unit: zod_1.z.string()
        .min(1, 'Unidade é obrigatória')
        .max(20, 'Unidade deve ter no máximo 20 caracteres'),
    unitPrice: zod_1.z.number()
        .min(0, 'Preço unitário deve ser zero ou positivo')
        .max(999999, 'Preço unitário muito alto'),
    totalPrice: zod_1.z.number()
        .min(0, 'Preço total deve ser zero ou positivo')
        .max(999999999, 'Preço total muito alto'),
    purchaseDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de compra inválida')
        .transform((date) => new Date(date)),
    supplier: zod_1.z.string()
        .max(200, 'Fornecedor deve ter no máximo 200 caracteres')
        .optional(),
    receiptPhotoUrl: zod_1.z.string()
        .url('URL da foto da nota fiscal inválida')
        .optional(),
    ocrConfidence: zod_1.z.number()
        .min(0, 'Confiança do OCR deve ser entre 0 e 1')
        .max(1, 'Confiança do OCR deve ser entre 0 e 1')
        .optional(),
    notes: zod_1.z.string()
        .max(1000, 'Observações devem ter no máximo 1000 caracteres')
        .optional(),
});
// Material update schema
exports.updateMaterialSchema = zod_1.z.object({
    name: zod_1.z.string()
        .min(2, 'Nome do material deve ter pelo menos 2 caracteres')
        .max(200, 'Nome do material deve ter no máximo 200 caracteres')
        .optional(),
    category: zod_1.z.string()
        .min(1, 'Categoria é obrigatória')
        .max(50, 'Categoria deve ter no máximo 50 caracteres')
        .optional(),
    quantity: zod_1.z.number()
        .positive('Quantidade deve ser um valor positivo')
        .max(999999, 'Quantidade muito alta')
        .optional(),
    unit: zod_1.z.string()
        .min(1, 'Unidade é obrigatória')
        .max(20, 'Unidade deve ter no máximo 20 caracteres')
        .optional(),
    unitPrice: zod_1.z.number()
        .min(0, 'Preço unitário deve ser zero ou positivo')
        .max(999999, 'Preço unitário muito alto')
        .optional(),
    totalPrice: zod_1.z.number()
        .min(0, 'Preço total deve ser zero ou positivo')
        .max(999999999, 'Preço total muito alto')
        .optional(),
    purchaseDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de compra inválida')
        .transform((date) => new Date(date))
        .optional(),
    status: zod_1.z.enum(['planned', 'bought', 'used'], {
        errorMap: () => ({ message: 'Status deve ser: planejado, comprado ou usado' })
    }).optional(),
    supplier: zod_1.z.string()
        .max(200, 'Fornecedor deve ter no máximo 200 caracteres')
        .optional(),
    phaseId: zod_1.z.string().uuid('ID da fase inválido').optional(),
    notes: zod_1.z.string()
        .max(1000, 'Observações devem ter no máximo 1000 caracteres')
        .optional(),
});
// Material query filters schema
exports.materialQuerySchema = zod_1.z.object({
    projectId: zod_1.z.string().uuid('ID do projeto inválido'),
    category: zod_1.z.string().optional(),
    status: zod_1.z.enum(['planned', 'bought', 'used']).optional(),
    phaseId: zod_1.z.string().uuid('ID da fase inválido').optional(),
    supplier: zod_1.z.string().optional(),
    startDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de início inválida')
        .transform((date) => new Date(date))
        .optional(),
    endDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de fim inválida')
        .transform((date) => new Date(date))
        .optional(),
    page: zod_1.z.coerce.number().min(1).default(1),
    limit: zod_1.z.coerce.number().min(1).max(100).default(20),
    sortBy: zod_1.z.enum(['name', 'purchaseDate', 'totalPrice', 'createdAt']).default('purchaseDate'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
    search: zod_1.z.string().optional(),
});
// Bulk material operation schema
exports.bulkMaterialUpdateSchema = zod_1.z.object({
    materialIds: zod_1.z.array(zod_1.z.string().uuid('ID do material inválido'))
        .min(1, 'Pelo menos um material deve ser selecionado')
        .max(100, 'Máximo 100 materiais por operação'),
    operation: zod_1.z.enum(['updateStatus', 'updatePhase', 'delete'], {
        errorMap: () => ({ message: 'Operação inválida' })
    }),
    data: zod_1.z.object({
        status: zod_1.z.enum(['planned', 'bought', 'used']).optional(),
        phaseId: zod_1.z.string().uuid('ID da fase inválido').optional(),
    }).optional(),
});
// OCR material extraction schema
exports.ocrMaterialSchema = zod_1.z.object({
    name: zod_1.z.string(),
    quantity: zod_1.z.number().positive(),
    unit: zod_1.z.string(),
    unitPrice: zod_1.z.number().min(0),
    totalPrice: zod_1.z.number().min(0),
    confidence: zod_1.z.number().min(0).max(1),
    category: zod_1.z.string().optional(),
});
// Common Brazilian construction materials with typical units
exports.COMMON_MATERIALS = [
    { name: 'Cimento CP2 50kg', unit: 'saco', category: 'Material de Construção' },
    { name: 'Areia média', unit: 'm³', category: 'Material de Construção' },
    { name: 'Brita 1', unit: 'm³', category: 'Material de Construção' },
    { name: 'Tijolo comum', unit: 'milheiro', category: 'Material de Construção' },
    { name: 'Bloco cerâmico 14x19x29', unit: 'unidade', category: 'Material de Construção' },
    { name: 'Ferro 10mm', unit: 'kg', category: 'Material de Construção' },
    { name: 'Ferro 8mm', unit: 'kg', category: 'Material de Construção' },
    { name: 'Cal hidratada', unit: 'saco', category: 'Material de Construção' },
    { name: 'Argamassa AC2', unit: 'saco', category: 'Material de Construção' },
    { name: 'Fio 2,5mm', unit: 'metro', category: 'Instalações' },
    { name: 'Fio 4mm', unit: 'metro', category: 'Instalações' },
    { name: 'Cano PVC 100mm', unit: 'metro', category: 'Instalações' },
    { name: 'Cano PVC 50mm', unit: 'metro', category: 'Instalações' },
    { name: 'Registro de gaveta 3/4"', unit: 'unidade', category: 'Instalações' },
    { name: 'Tomada 2P+T', unit: 'unidade', category: 'Instalações' },
    { name: 'Interruptor simples', unit: 'unidade', category: 'Instalações' },
    { name: 'Tinta acrílica branca', unit: 'galão', category: 'Acabamentos' },
    { name: 'Piso cerâmico 45x45', unit: 'm²', category: 'Acabamentos' },
    { name: 'Azulejo branco 20x30', unit: 'm²', category: 'Acabamentos' },
    { name: 'Porta madeira 80cm', unit: 'unidade', category: 'Acabamentos' },
    { name: 'Janela alumínio 100x120', unit: 'unidade', category: 'Acabamentos' },
];
// Material status labels for UI
exports.MATERIAL_STATUS_LABELS = {
    planned: 'Planejado',
    bought: 'Comprado',
    used: 'Usado'
};
// Material status colors
exports.MATERIAL_STATUS_COLORS = {
    planned: '#6b7280', // Gray
    bought: '#f59e0b', // Amber
    used: '#10b981' // Green
};
// Default material categories with icons and colors
exports.DEFAULT_MATERIAL_CATEGORIES = [
    {
        name: 'Material de Construção',
        icon: '🏗️',
        color: '#f59e0b',
        keywords: ['cimento', 'tijolo', 'bloco', 'areia', 'brita', 'cal', 'argamassa', 'ferro', 'aço']
    },
    {
        name: 'Instalações',
        icon: '⚡',
        color: '#3b82f6',
        keywords: ['fio', 'cabo', 'cano', 'tubo', 'registro', 'torneira', 'chuveiro', 'elétrica', 'hidráulica']
    },
    {
        name: 'Acabamentos',
        icon: '🎨',
        color: '#10b981',
        keywords: ['tinta', 'piso', 'azulejo', 'cerâmica', 'porta', 'janela', 'vidro', 'madeira']
    },
    {
        name: 'Ferramentas',
        icon: '🔧',
        color: '#8b5cf6',
        keywords: ['furadeira', 'martelo', 'parafuso', 'prego', 'serra', 'broca', 'chave']
    },
    {
        name: 'Mão de Obra',
        icon: '👷',
        color: '#ef4444',
        keywords: ['pedreiro', 'servente', 'eletricista', 'encanador', 'pintor', 'azulejista']
    },
    {
        name: 'Outros',
        icon: '📦',
        color: '#6b7280',
        keywords: ['diversos', 'outros', 'geral']
    }
];
//# sourceMappingURL=material.js.map