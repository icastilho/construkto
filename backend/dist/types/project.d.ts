import { z } from 'zod';
export declare const createProjectSchema: z.ZodObject<{
    name: z.ZodDefault<z.ZodString>;
    type: z.ZodDefault<z.ZodEnum<["house", "apartment", "commercial"]>>;
    totalBudget: z.ZodNumber;
    startDate: z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>;
    expectedEndDate: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>>;
    address: z.ZodOptional<z.ZodString>;
    areaM2: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    type?: "house" | "apartment" | "commercial";
    name?: string;
    totalBudget?: number;
    startDate?: Date;
    expectedEndDate?: Date;
    address?: string;
    areaM2?: number;
}, {
    type?: "house" | "apartment" | "commercial";
    name?: string;
    totalBudget?: number;
    startDate?: string;
    expectedEndDate?: string;
    address?: string;
    areaM2?: number;
}>;
export declare const updateProjectSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["house", "apartment", "commercial"]>>;
    totalBudget: z.ZodOptional<z.ZodNumber>;
    startDate: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>>;
    expectedEndDate: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>>;
    address: z.ZodOptional<z.ZodString>;
    areaM2: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<["planning", "active", "paused", "completed", "cancelled"]>>;
}, "strip", z.ZodTypeAny, {
    type?: "house" | "apartment" | "commercial";
    status?: "planning" | "active" | "paused" | "completed" | "cancelled";
    name?: string;
    totalBudget?: number;
    startDate?: Date;
    expectedEndDate?: Date;
    address?: string;
    areaM2?: number;
}, {
    type?: "house" | "apartment" | "commercial";
    status?: "planning" | "active" | "paused" | "completed" | "cancelled";
    name?: string;
    totalBudget?: number;
    startDate?: string;
    expectedEndDate?: string;
    address?: string;
    areaM2?: number;
}>;
export declare const projectQuerySchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["planning", "active", "paused", "completed", "cancelled"]>>;
    type: z.ZodOptional<z.ZodEnum<["house", "apartment", "commercial"]>>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "startDate", "createdAt", "progressPercentage"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    type?: "house" | "apartment" | "commercial";
    status?: "planning" | "active" | "paused" | "completed" | "cancelled";
    page?: number;
    limit?: number;
    sortBy?: "name" | "startDate" | "createdAt" | "progressPercentage";
    sortOrder?: "asc" | "desc";
}, {
    type?: "house" | "apartment" | "commercial";
    status?: "planning" | "active" | "paused" | "completed" | "cancelled";
    page?: number;
    limit?: number;
    sortBy?: "name" | "startDate" | "createdAt" | "progressPercentage";
    sortOrder?: "asc" | "desc";
}>;
export type CreateProjectRequest = z.infer<typeof createProjectSchema>;
export type UpdateProjectRequest = z.infer<typeof updateProjectSchema>;
export type ProjectQueryParams = z.infer<typeof projectQuerySchema>;
export interface Project {
    id: string;
    userId: string;
    name: string;
    type: 'house' | 'apartment' | 'commercial';
    totalBudget: number;
    startDate: Date;
    expectedEndDate?: Date;
    currentPhaseId?: string;
    progressPercentage: number;
    status: 'planning' | 'active' | 'paused' | 'completed' | 'cancelled';
    address?: string;
    areaM2?: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface Phase {
    id: string;
    projectId: string;
    name: string;
    description?: string;
    phaseOrder: number;
    status: 'not_started' | 'in_progress' | 'completed';
    startDate?: Date;
    completionDate?: Date;
    expectedDurationDays?: number;
    progressPercentage: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface ProjectWithDetails extends Project {
    phases: Phase[];
    statistics: {
        totalExpenses: number;
        remainingBudget: number;
        budgetUsedPercentage: number;
        totalMaterials: number;
        totalPhotos: number;
        daysElapsed: number;
        estimatedDaysRemaining?: number;
        isOnSchedule: boolean;
    };
    currentPhase?: Phase;
}
export interface ProjectDashboard {
    project: ProjectWithDetails;
    recentActivity: {
        materials: Array<{
            id: string;
            name: string;
            totalPrice: number;
            purchaseDate: Date;
        }>;
        photos: Array<{
            id: string;
            photoUrl: string;
            caption?: string;
            takenAt: Date;
        }>;
        phaseUpdates: Array<{
            id: string;
            phaseName: string;
            previousStatus: string;
            newStatus: string;
            updatedAt: Date;
        }>;
    };
    smartSuggestions: Array<{
        type: 'budget' | 'timeline' | 'material' | 'quality';
        priority: 'low' | 'medium' | 'high';
        title: string;
        message: string;
        actionRequired: boolean;
    }>;
}
export interface ProjectStatistics {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalBudget: number;
    totalExpenses: number;
    averageProgressPercentage: number;
    projectsByType: {
        house: number;
        apartment: number;
        commercial: number;
    };
    projectsByStatus: {
        planning: number;
        active: number;
        paused: number;
        completed: number;
        cancelled: number;
    };
}
export declare const DEFAULT_PHASES: {
    name: string;
    description: string;
    order: number;
    expectedDurationDays: number;
}[];
export declare const PROJECT_TYPE_LABELS: {
    readonly house: "Casa";
    readonly apartment: "Apartamento";
    readonly commercial: "Comercial";
};
export declare const PROJECT_STATUS_LABELS: {
    readonly planning: "Planejamento";
    readonly active: "Em Andamento";
    readonly paused: "Pausado";
    readonly completed: "Concluído";
    readonly cancelled: "Cancelado";
};
export declare const PHASE_STATUS_LABELS: {
    readonly not_started: "Não Iniciado";
    readonly in_progress: "Em Andamento";
    readonly completed: "Concluído";
};
//# sourceMappingURL=project.d.ts.map