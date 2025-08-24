import { z } from 'zod';
export declare const createMaterialSchema: z.ZodObject<{
    projectId: z.ZodString;
    phaseId: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    category: z.ZodString;
    quantity: z.ZodNumber;
    unit: z.ZodString;
    unitPrice: z.ZodNumber;
    totalPrice: z.ZodNumber;
    purchaseDate: z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>;
    supplier: z.ZodOptional<z.ZodString>;
    receiptPhotoUrl: z.ZodOptional<z.ZodString>;
    ocrConfidence: z.ZodOptional<z.ZodNumber>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    projectId?: string;
    phaseId?: string;
    name?: string;
    category?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    totalPrice?: number;
    purchaseDate?: Date;
    supplier?: string;
    receiptPhotoUrl?: string;
    ocrConfidence?: number;
    notes?: string;
}, {
    projectId?: string;
    phaseId?: string;
    name?: string;
    category?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    totalPrice?: number;
    purchaseDate?: string;
    supplier?: string;
    receiptPhotoUrl?: string;
    ocrConfidence?: number;
    notes?: string;
}>;
export declare const updateMaterialSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    quantity: z.ZodOptional<z.ZodNumber>;
    unit: z.ZodOptional<z.ZodString>;
    unitPrice: z.ZodOptional<z.ZodNumber>;
    totalPrice: z.ZodOptional<z.ZodNumber>;
    purchaseDate: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>>;
    status: z.ZodOptional<z.ZodEnum<["planned", "bought", "used"]>>;
    supplier: z.ZodOptional<z.ZodString>;
    phaseId: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "planned" | "bought" | "used";
    phaseId?: string;
    name?: string;
    category?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    totalPrice?: number;
    purchaseDate?: Date;
    supplier?: string;
    notes?: string;
}, {
    status?: "planned" | "bought" | "used";
    phaseId?: string;
    name?: string;
    category?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    totalPrice?: number;
    purchaseDate?: string;
    supplier?: string;
    notes?: string;
}>;
export declare const materialQuerySchema: z.ZodObject<{
    projectId: z.ZodString;
    category: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["planned", "bought", "used"]>>;
    phaseId: z.ZodOptional<z.ZodString>;
    supplier: z.ZodOptional<z.ZodString>;
    startDate: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>>;
    endDate: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "purchaseDate", "totalPrice", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "planned" | "bought" | "used";
    projectId?: string;
    phaseId?: string;
    search?: string;
    startDate?: Date;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "totalPrice" | "purchaseDate";
    sortOrder?: "asc" | "desc";
    category?: string;
    supplier?: string;
    endDate?: Date;
}, {
    status?: "planned" | "bought" | "used";
    projectId?: string;
    phaseId?: string;
    search?: string;
    startDate?: string;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "totalPrice" | "purchaseDate";
    sortOrder?: "asc" | "desc";
    category?: string;
    supplier?: string;
    endDate?: string;
}>;
export declare const bulkMaterialUpdateSchema: z.ZodObject<{
    materialIds: z.ZodArray<z.ZodString, "many">;
    operation: z.ZodEnum<["updateStatus", "updatePhase", "delete"]>;
    data: z.ZodOptional<z.ZodObject<{
        status: z.ZodOptional<z.ZodEnum<["planned", "bought", "used"]>>;
        phaseId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status?: "planned" | "bought" | "used";
        phaseId?: string;
    }, {
        status?: "planned" | "bought" | "used";
        phaseId?: string;
    }>>;
}, "strip", z.ZodTypeAny, {
    materialIds?: string[];
    operation?: "delete" | "updateStatus" | "updatePhase";
    data?: {
        status?: "planned" | "bought" | "used";
        phaseId?: string;
    };
}, {
    materialIds?: string[];
    operation?: "delete" | "updateStatus" | "updatePhase";
    data?: {
        status?: "planned" | "bought" | "used";
        phaseId?: string;
    };
}>;
export declare const ocrMaterialSchema: z.ZodObject<{
    name: z.ZodString;
    quantity: z.ZodNumber;
    unit: z.ZodString;
    unitPrice: z.ZodNumber;
    totalPrice: z.ZodNumber;
    confidence: z.ZodNumber;
    category: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    category?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    totalPrice?: number;
    confidence?: number;
}, {
    name?: string;
    category?: string;
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    totalPrice?: number;
    confidence?: number;
}>;
export type CreateMaterialRequest = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialRequest = z.infer<typeof updateMaterialSchema>;
export type MaterialQueryParams = z.infer<typeof materialQuerySchema>;
export type BulkMaterialUpdate = z.infer<typeof bulkMaterialUpdateSchema>;
export type OCRMaterial = z.infer<typeof ocrMaterialSchema>;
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
export interface MaterialStatistics {
    totalMaterials: number;
    totalValue: number;
    materialsByStatus: {
        planned: {
            count: number;
            value: number;
        };
        bought: {
            count: number;
            value: number;
        };
        used: {
            count: number;
            value: number;
        };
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
export interface MaterialCategory {
    id: string;
    name: string;
    icon: string;
    color: string;
    keywords: string[];
    createdAt: Date;
}
export declare const COMMON_MATERIALS: readonly [{
    readonly name: "Cimento CP2 50kg";
    readonly unit: "saco";
    readonly category: "Material de Construção";
}, {
    readonly name: "Areia média";
    readonly unit: "m³";
    readonly category: "Material de Construção";
}, {
    readonly name: "Brita 1";
    readonly unit: "m³";
    readonly category: "Material de Construção";
}, {
    readonly name: "Tijolo comum";
    readonly unit: "milheiro";
    readonly category: "Material de Construção";
}, {
    readonly name: "Bloco cerâmico 14x19x29";
    readonly unit: "unidade";
    readonly category: "Material de Construção";
}, {
    readonly name: "Ferro 10mm";
    readonly unit: "kg";
    readonly category: "Material de Construção";
}, {
    readonly name: "Ferro 8mm";
    readonly unit: "kg";
    readonly category: "Material de Construção";
}, {
    readonly name: "Cal hidratada";
    readonly unit: "saco";
    readonly category: "Material de Construção";
}, {
    readonly name: "Argamassa AC2";
    readonly unit: "saco";
    readonly category: "Material de Construção";
}, {
    readonly name: "Fio 2,5mm";
    readonly unit: "metro";
    readonly category: "Instalações";
}, {
    readonly name: "Fio 4mm";
    readonly unit: "metro";
    readonly category: "Instalações";
}, {
    readonly name: "Cano PVC 100mm";
    readonly unit: "metro";
    readonly category: "Instalações";
}, {
    readonly name: "Cano PVC 50mm";
    readonly unit: "metro";
    readonly category: "Instalações";
}, {
    readonly name: "Registro de gaveta 3/4\"";
    readonly unit: "unidade";
    readonly category: "Instalações";
}, {
    readonly name: "Tomada 2P+T";
    readonly unit: "unidade";
    readonly category: "Instalações";
}, {
    readonly name: "Interruptor simples";
    readonly unit: "unidade";
    readonly category: "Instalações";
}, {
    readonly name: "Tinta acrílica branca";
    readonly unit: "galão";
    readonly category: "Acabamentos";
}, {
    readonly name: "Piso cerâmico 45x45";
    readonly unit: "m²";
    readonly category: "Acabamentos";
}, {
    readonly name: "Azulejo branco 20x30";
    readonly unit: "m²";
    readonly category: "Acabamentos";
}, {
    readonly name: "Porta madeira 80cm";
    readonly unit: "unidade";
    readonly category: "Acabamentos";
}, {
    readonly name: "Janela alumínio 100x120";
    readonly unit: "unidade";
    readonly category: "Acabamentos";
}];
export declare const MATERIAL_STATUS_LABELS: {
    readonly planned: "Planejado";
    readonly bought: "Comprado";
    readonly used: "Usado";
};
export declare const MATERIAL_STATUS_COLORS: {
    readonly planned: "#6b7280";
    readonly bought: "#f59e0b";
    readonly used: "#10b981";
};
export declare const DEFAULT_MATERIAL_CATEGORIES: readonly [{
    readonly name: "Material de Construção";
    readonly icon: "🏗️";
    readonly color: "#f59e0b";
    readonly keywords: readonly ["cimento", "tijolo", "bloco", "areia", "brita", "cal", "argamassa", "ferro", "aço"];
}, {
    readonly name: "Instalações";
    readonly icon: "⚡";
    readonly color: "#3b82f6";
    readonly keywords: readonly ["fio", "cabo", "cano", "tubo", "registro", "torneira", "chuveiro", "elétrica", "hidráulica"];
}, {
    readonly name: "Acabamentos";
    readonly icon: "🎨";
    readonly color: "#10b981";
    readonly keywords: readonly ["tinta", "piso", "azulejo", "cerâmica", "porta", "janela", "vidro", "madeira"];
}, {
    readonly name: "Ferramentas";
    readonly icon: "🔧";
    readonly color: "#8b5cf6";
    readonly keywords: readonly ["furadeira", "martelo", "parafuso", "prego", "serra", "broca", "chave"];
}, {
    readonly name: "Mão de Obra";
    readonly icon: "👷";
    readonly color: "#ef4444";
    readonly keywords: readonly ["pedreiro", "servente", "eletricista", "encanador", "pintor", "azulejista"];
}, {
    readonly name: "Outros";
    readonly icon: "📦";
    readonly color: "#6b7280";
    readonly keywords: readonly ["diversos", "outros", "geral"];
}];
//# sourceMappingURL=material.d.ts.map