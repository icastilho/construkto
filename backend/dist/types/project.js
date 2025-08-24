"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PHASE_STATUS_LABELS = exports.PROJECT_STATUS_LABELS = exports.PROJECT_TYPE_LABELS = exports.DEFAULT_PHASES = exports.projectQuerySchema = exports.updateProjectSchema = exports.createProjectSchema = void 0;
const zod_1 = require("zod");
// Project creation schema
exports.createProjectSchema = zod_1.z.object({
    name: zod_1.z.string()
        .min(2, 'Nome do projeto deve ter pelo menos 2 caracteres')
        .max(100, 'Nome do projeto deve ter no máximo 100 caracteres')
        .default('Minha Obra'),
    type: zod_1.z.enum(['house', 'apartment', 'commercial'], {
        errorMap: () => ({ message: 'Tipo deve ser: casa, apartamento ou comercial' })
    }).default('house'),
    totalBudget: zod_1.z.number()
        .positive('Orçamento deve ser um valor positivo')
        .max(999999999, 'Orçamento muito alto'),
    startDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de início inválida')
        .transform((date) => new Date(date)),
    expectedEndDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de término inválida')
        .transform((date) => new Date(date))
        .optional(),
    address: zod_1.z.string()
        .max(500, 'Endereço deve ter no máximo 500 caracteres')
        .optional(),
    areaM2: zod_1.z.number()
        .positive('Área deve ser um valor positivo')
        .max(999999, 'Área muito grande')
        .optional(),
});
// Project update schema
exports.updateProjectSchema = zod_1.z.object({
    name: zod_1.z.string()
        .min(2, 'Nome do projeto deve ter pelo menos 2 caracteres')
        .max(100, 'Nome do projeto deve ter no máximo 100 caracteres')
        .optional(),
    type: zod_1.z.enum(['house', 'apartment', 'commercial'], {
        errorMap: () => ({ message: 'Tipo deve ser: casa, apartamento ou comercial' })
    }).optional(),
    totalBudget: zod_1.z.number()
        .positive('Orçamento deve ser um valor positivo')
        .max(999999999, 'Orçamento muito alto')
        .optional(),
    startDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de início inválida')
        .transform((date) => new Date(date))
        .optional(),
    expectedEndDate: zod_1.z.string()
        .refine((date) => !isNaN(Date.parse(date)), 'Data de término inválida')
        .transform((date) => new Date(date))
        .optional(),
    address: zod_1.z.string()
        .max(500, 'Endereço deve ter no máximo 500 caracteres')
        .optional(),
    areaM2: zod_1.z.number()
        .positive('Área deve ser um valor positivo')
        .max(999999, 'Área muito grande')
        .optional(),
    status: zod_1.z.enum(['planning', 'active', 'paused', 'completed', 'cancelled'], {
        errorMap: () => ({ message: 'Status inválido' })
    }).optional(),
});
// Project query filters schema
exports.projectQuerySchema = zod_1.z.object({
    status: zod_1.z.enum(['planning', 'active', 'paused', 'completed', 'cancelled']).optional(),
    type: zod_1.z.enum(['house', 'apartment', 'commercial']).optional(),
    page: zod_1.z.coerce.number().min(1).default(1),
    limit: zod_1.z.coerce.number().min(1).max(100).default(10),
    sortBy: zod_1.z.enum(['name', 'startDate', 'createdAt', 'progressPercentage']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
// Default construction phases
exports.DEFAULT_PHASES = [
    {
        name: 'Fundação e Estrutura',
        description: 'Escavação, fundação, pilares e vigas',
        order: 1,
        expectedDurationDays: 30
    },
    {
        name: 'Alvenaria e Telhado',
        description: 'Construção de paredes e cobertura',
        order: 2,
        expectedDurationDays: 45
    },
    {
        name: 'Instalações',
        description: 'Elétrica, hidráulica e outros sistemas',
        order: 3,
        expectedDurationDays: 25
    },
    {
        name: 'Acabamentos',
        description: 'Pisos, pintura, revestimentos e detalhes',
        order: 4,
        expectedDurationDays: 40
    },
    {
        name: 'Finalização',
        description: 'Limpeza final e entrega',
        order: 5,
        expectedDurationDays: 10
    }
];
// Project type labels for UI
exports.PROJECT_TYPE_LABELS = {
    house: 'Casa',
    apartment: 'Apartamento',
    commercial: 'Comercial'
};
// Project status labels for UI
exports.PROJECT_STATUS_LABELS = {
    planning: 'Planejamento',
    active: 'Em Andamento',
    paused: 'Pausado',
    completed: 'Concluído',
    cancelled: 'Cancelado'
};
// Phase status labels for UI
exports.PHASE_STATUS_LABELS = {
    not_started: 'Não Iniciado',
    in_progress: 'Em Andamento',
    completed: 'Concluído'
};
//# sourceMappingURL=project.js.map