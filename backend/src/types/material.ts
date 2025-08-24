import { z } from 'zod';

// Material creation schema
export const createMaterialSchema = z.object({
  projectId: z.string().uuid('ID do projeto inválido'),
  phaseId: z.string().uuid('ID da fase inválido').optional(),
  name: z.string()
    .min(2, 'Nome do material deve ter pelo menos 2 caracteres')
    .max(200, 'Nome do material deve ter no máximo 200 caracteres'),
  category: z.string()
    .min(1, 'Categoria é obrigatória')
    .max(50, 'Categoria deve ter no máximo 50 caracteres'),
  quantity: z.number()
    .positive('Quantidade deve ser um valor positivo')
    .max(999999, 'Quantidade muito alta'),
  unit: z.string()
    .min(1, 'Unidade é obrigatória')
    .max(20, 'Unidade deve ter no máximo 20 caracteres'),
  unitPrice: z.number()
    .min(0, 'Preço unitário deve ser zero ou positivo')
    .max(999999, 'Preço unitário muito alto'),
  totalPrice: z.number()
    .min(0, 'Preço total deve ser zero ou positivo')
    .max(999999999, 'Preço total muito alto'),
  purchaseDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de compra inválida')
    .transform((date) => new Date(date)),
  supplier: z.string()
    .max(200, 'Fornecedor deve ter no máximo 200 caracteres')
    .optional(),
  receiptPhotoUrl: z.string()
    .url('URL da foto da nota fiscal inválida')
    .optional(),
  ocrConfidence: z.number()
    .min(0, 'Confiança do OCR deve ser entre 0 e 1')
    .max(1, 'Confiança do OCR deve ser entre 0 e 1')
    .optional(),
  notes: z.string()
    .max(1000, 'Observações devem ter no máximo 1000 caracteres')
    .optional(),
});

// Material update schema
export const updateMaterialSchema = z.object({
  name: z.string()
    .min(2, 'Nome do material deve ter pelo menos 2 caracteres')
    .max(200, 'Nome do material deve ter no máximo 200 caracteres')
    .optional(),
  category: z.string()
    .min(1, 'Categoria é obrigatória')
    .max(50, 'Categoria deve ter no máximo 50 caracteres')
    .optional(),
  quantity: z.number()
    .positive('Quantidade deve ser um valor positivo')
    .max(999999, 'Quantidade muito alta')
    .optional(),
  unit: z.string()
    .min(1, 'Unidade é obrigatória')
    .max(20, 'Unidade deve ter no máximo 20 caracteres')
    .optional(),
  unitPrice: z.number()
    .min(0, 'Preço unitário deve ser zero ou positivo')
    .max(999999, 'Preço unitário muito alto')
    .optional(),
  totalPrice: z.number()
    .min(0, 'Preço total deve ser zero ou positivo')
    .max(999999999, 'Preço total muito alto')
    .optional(),
  purchaseDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de compra inválida')
    .transform((date) => new Date(date))
    .optional(),
  status: z.enum(['planned', 'bought', 'used'], {
    errorMap: () => ({ message: 'Status deve ser: planejado, comprado ou usado' })
  }).optional(),
  supplier: z.string()
    .max(200, 'Fornecedor deve ter no máximo 200 caracteres')
    .optional(),
  phaseId: z.string().uuid('ID da fase inválido').optional(),
  notes: z.string()
    .max(1000, 'Observações devem ter no máximo 1000 caracteres')
    .optional(),
});

// Material query filters schema
export const materialQuerySchema = z.object({
  projectId: z.string().uuid('ID do projeto inválido'),
  category: z.string().optional(),
  status: z.enum(['planned', 'bought', 'used']).optional(),
  phaseId: z.string().uuid('ID da fase inválido').optional(),
  supplier: z.string().optional(),
  startDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de início inválida')
    .transform((date) => new Date(date))
    .optional(),
  endDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de fim inválida')
    .transform((date) => new Date(date))
    .optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.enum(['name', 'purchaseDate', 'totalPrice', 'createdAt']).default('purchaseDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
});

// Bulk material operation schema
export const bulkMaterialUpdateSchema = z.object({
  materialIds: z.array(z.string().uuid('ID do material inválido'))
    .min(1, 'Pelo menos um material deve ser selecionado')
    .max(100, 'Máximo 100 materiais por operação'),
  operation: z.enum(['updateStatus', 'updatePhase', 'delete'], {
    errorMap: () => ({ message: 'Operação inválida' })
  }),
  data: z.object({
    status: z.enum(['planned', 'bought', 'used']).optional(),
    phaseId: z.string().uuid('ID da fase inválido').optional(),
  }).optional(),
});

// OCR material extraction schema
export const ocrMaterialSchema = z.object({
  name: z.string(),
  quantity: z.number().positive(),
  unit: z.string(),
  unitPrice: z.number().min(0),
  totalPrice: z.number().min(0),
  confidence: z.number().min(0).max(1),
  category: z.string().optional(),
});

// Type definitions
export type CreateMaterialRequest = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialRequest = z.infer<typeof updateMaterialSchema>;
export type MaterialQueryParams = z.infer<typeof materialQuerySchema>;
export type BulkMaterialUpdate = z.infer<typeof bulkMaterialUpdateSchema>;
export type OCRMaterial = z.infer<typeof ocrMaterialSchema>;

// Material interface
export interface Material {
  id: string;
  projectId: string;
  phaseId?: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  purchaseDate: Date;
  status: 'planned' | 'bought' | 'used';
  supplier?: string;
  receiptPhotoUrl?: string;
  ocrConfidence?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Material with category and phase details
export interface MaterialWithDetails extends Material {
  categoryInfo?: {
    name: string;
    icon: string;
    color: string;
  };
  phaseInfo?: {
    name: string;
    order: number;
  };
}

// Material statistics
export interface MaterialStatistics {
  totalMaterials: number;
  totalValue: number;
  materialsByStatus: {
    planned: { count: number; value: number };
    bought: { count: number; value: number };
    used: { count: number; value: number };
  };
  materialsByCategory: Array<{
    category: string;
    count: number;
    value: number;
    percentage: number;
  }>;
  topSuppliers: Array<{
    supplier: string;
    count: number;
    value: number;
  }>;
  recentPurchases: Array<{
    id: string;
    name: string;
    totalPrice: number;
    purchaseDate: Date;
  }>;
  lowStockAlerts: Array<{
    id: string;
    name: string;
    currentQuantity: number;
    suggestedQuantity: number;
  }>;
  excessMaterials: Array<{
    id: string;
    name: string;
    currentQuantity: number;
    usedQuantity: number;
    excessQuantity: number;
  }>;
}

// Smart material suggestions
export interface MaterialSuggestion {
  type: 'shortage' | 'excess' | 'purchase' | 'usage';
  priority: 'low' | 'medium' | 'high';
  title: string;
  message: string;
  materialId?: string;
  suggestedAction: string;
  estimatedCost?: number;
  estimatedSavings?: number;
}

// Material category interface
export interface MaterialCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  keywords: string[];
  createdAt: Date;
}

// Common Brazilian construction materials with typical units
export const COMMON_MATERIALS = [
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
] as const;

// Material status labels for UI
export const MATERIAL_STATUS_LABELS = {
  planned: 'Planejado',
  bought: 'Comprado',
  used: 'Usado'
} as const;

// Material status colors
export const MATERIAL_STATUS_COLORS = {
  planned: '#6b7280', // Gray
  bought: '#f59e0b', // Amber
  used: '#10b981'     // Green
} as const;

// Default material categories with icons and colors
export const DEFAULT_MATERIAL_CATEGORIES = [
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
] as const;