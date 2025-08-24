export interface ProgressPhoto {
    id: string;
    projectId: string;
    phaseId: string;
    fileId: string;
    fileName: string;
    fileUrl: string;
    thumbnailUrl?: string;
    description?: string;
    takenAt: Date;
    location?: {
        latitude: number;
        longitude: number;
        address?: string;
    };
    metadata?: {
        weather?: {
            condition: string;
            temperature: number;
            humidity?: number;
        };
        workersPresent?: number;
        equipmentUsed?: string[];
        materialsSeen?: string[];
        qualityScore?: number;
        notes?: string;
    };
    tags: string[];
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface ProgressUpdate {
    id: string;
    projectId: string;
    phaseId: string;
    previousPercentage: number;
    newPercentage: number;
    description?: string;
    photoIds: string[];
    estimatedCompletion?: Date;
    workersCount?: number;
    hoursWorked?: number;
    materialUsed?: Array<{
        materialId: string;
        quantity: number;
        unit: string;
    }>;
    qualityCheck?: {
        passed: boolean;
        score: number;
        issues?: string[];
        inspector?: string;
    };
    weatherConditions?: {
        condition: string;
        temperature: number;
        suitable: boolean;
    };
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface ProgressTimeline {
    projectId: string;
    totalProgress: number;
    phases: Array<{
        phaseId: string;
        phaseName: string;
        phaseOrder: number;
        progress: number;
        status: 'not_started' | 'in_progress' | 'completed';
        startDate?: Date;
        completionDate?: Date;
        estimatedDuration: number;
        actualDuration?: number;
        updates: Array<{
            updateId: string;
            percentage: number;
            description?: string;
            photoCount: number;
            updatedAt: Date;
        }>;
    }>;
    milestones: Array<{
        phaseId: string;
        phaseName: string;
        completedAt?: Date;
        isCompleted: boolean;
        daysToComplete?: number;
    }>;
    projectedCompletion: Date;
    daysRemaining: number;
    isOnSchedule: boolean;
    delayDays?: number;
}
export interface ProgressAnalytics {
    projectId: string;
    overallProgress: number;
    completedPhases: number;
    totalPhases: number;
    averagePhaseCompletion: number;
    projectDuration: number;
    estimatedTotalDuration: number;
    actualVsEstimated: number;
    progressVelocity: number;
    recentVelocity: number;
    velocityTrend: 'increasing' | 'stable' | 'decreasing';
    totalPhotos: number;
    photosLastWeek: number;
    photosPerPhase: Record<string, number>;
    averagePhotosPerUpdate: number;
    averageQualityScore: number;
    qualityTrend: 'improving' | 'stable' | 'declining';
    issuesReported: number;
    onSchedulePhases: number;
    delayedPhases: number;
    averageDelay: number;
    criticalDelays: Array<{
        phaseId: string;
        phaseName: string;
        delayDays: number;
        impact: 'low' | 'medium' | 'high';
    }>;
    estimatedCompletion: Date;
    confidenceLevel: number;
    riskFactors: Array<{
        type: 'weather' | 'materials' | 'workers' | 'quality' | 'budget';
        level: 'low' | 'medium' | 'high';
        description: string;
    }>;
}
export interface CreateProgressPhotoRequest {
    projectId: string;
    phaseId: string;
    file: string;
    fileName: string;
    description?: string;
    location?: {
        latitude: number;
        longitude: number;
        address?: string;
    };
    metadata?: {
        weather?: {
            condition: string;
            temperature: number;
            humidity?: number;
        };
        workersPresent?: number;
        equipmentUsed?: string[];
        materialsSeen?: string[];
        notes?: string;
    };
    tags?: string[];
}
export interface CreateProgressUpdateRequest {
    projectId: string;
    phaseId: string;
    newPercentage: number;
    description?: string;
    photoFiles?: Array<{
        file: string;
        fileName: string;
        description?: string;
    }>;
    estimatedCompletion?: Date;
    workersCount?: number;
    hoursWorked?: number;
    materialUsed?: Array<{
        materialId: string;
        quantity: number;
        unit: string;
    }>;
    qualityCheck?: {
        passed: boolean;
        score: number;
        issues?: string[];
        inspector?: string;
    };
    weatherConditions?: {
        condition: string;
        temperature: number;
        suitable: boolean;
    };
}
export interface UpdateProgressUpdateRequest {
    newPercentage?: number;
    description?: string;
    estimatedCompletion?: Date;
    workersCount?: number;
    hoursWorked?: number;
    qualityCheck?: {
        passed: boolean;
        score: number;
        issues?: string[];
        inspector?: string;
    };
}
export interface ProgressPhotoQueryParams {
    projectId?: string;
    phaseId?: string;
    startDate?: string;
    endDate?: string;
    tags?: string[];
    hasLocation?: boolean;
    qualityScore?: number;
    limit?: number;
    offset?: number;
    sortBy?: 'takenAt' | 'createdAt' | 'qualityScore';
    sortOrder?: 'asc' | 'desc';
}
export interface ProgressUpdateQueryParams {
    projectId?: string;
    phaseId?: string;
    startDate?: string;
    endDate?: string;
    hasPhotos?: boolean;
    hasQualityCheck?: boolean;
    limit?: number;
    offset?: number;
    sortBy?: 'createdAt' | 'newPercentage';
    sortOrder?: 'asc' | 'desc';
}
export interface ProgressReport {
    projectId: string;
    projectName: string;
    reportPeriod: {
        startDate: Date;
        endDate: Date;
    };
    summary: {
        overallProgress: number;
        completedPhases: number;
        totalPhases: number;
        photosCount: number;
        updatesCount: number;
        averageQuality: number;
    };
    phases: Array<{
        phaseName: string;
        progress: number;
        status: string;
        startDate?: Date;
        completionDate?: Date;
        photosCount: number;
        key_achievements: string[];
        issues: string[];
    }>;
    timeline: {
        isOnSchedule: boolean;
        estimatedCompletion: Date;
        delayDays?: number;
        criticalPath: string[];
    };
    quality: {
        averageScore: number;
        trend: string;
        totalIssues: number;
        resolvedIssues: number;
    };
    recommendations: string[];
    nextSteps: string[];
    generatedAt: Date;
}
export declare const CONSTRUCTION_PHASES_PROGRESS_TEMPLATES: {
    readonly Fundação: {
        readonly milestones: readonly [{
            readonly percentage: 25;
            readonly description: "Escavação concluída";
        }, {
            readonly percentage: 50;
            readonly description: "Armação posicionada";
        }, {
            readonly percentage: 75;
            readonly description: "Concretagem realizada";
        }, {
            readonly percentage: 100;
            readonly description: "Cura do concreto finalizada";
        }];
        readonly qualityChecks: readonly [{
            readonly percentage: 50;
            readonly description: "Verificar alinhamento da armação";
        }, {
            readonly percentage: 75;
            readonly description: "Controlar slump do concreto";
        }, {
            readonly percentage: 100;
            readonly description: "Testar resistência do concreto";
        }];
        readonly estimatedDuration: 7;
        readonly criticalMaterials: readonly ["cimento", "ferro", "areia", "brita"];
    };
    readonly Estrutura: {
        readonly milestones: readonly [{
            readonly percentage: 20;
            readonly description: "Pilares do térreo concluídos";
        }, {
            readonly percentage: 40;
            readonly description: "Vigas do térreo finalizadas";
        }, {
            readonly percentage: 60;
            readonly description: "Laje do térreo executada";
        }, {
            readonly percentage: 80;
            readonly description: "Estrutura do pavimento superior";
        }, {
            readonly percentage: 100;
            readonly description: "Estrutura totalmente concluída";
        }];
        readonly qualityChecks: readonly [{
            readonly percentage: 20;
            readonly description: "Verificar prumo dos pilares";
        }, {
            readonly percentage: 60;
            readonly description: "Testar nivelamento da laje";
        }, {
            readonly percentage: 100;
            readonly description: "Inspeção estrutural geral";
        }];
        readonly estimatedDuration: 14;
        readonly criticalMaterials: readonly ["cimento", "ferro", "forma", "escoramento"];
    };
    readonly Alvenaria: {
        readonly milestones: readonly [{
            readonly percentage: 30;
            readonly description: "Paredes externas elevadas";
        }, {
            readonly percentage: 60;
            readonly description: "Divisórias internas concluídas";
        }, {
            readonly percentage: 90;
            readonly description: "Vãos para portas e janelas";
        }, {
            readonly percentage: 100;
            readonly description: "Alvenaria finalizada";
        }];
        readonly qualityChecks: readonly [{
            readonly percentage: 30;
            readonly description: "Verificar alinhamento das paredes";
        }, {
            readonly percentage: 60;
            readonly description: "Conferir esquadrias dos vãos";
        }, {
            readonly percentage: 90;
            readonly description: "Testar prumo e nível";
        }];
        readonly estimatedDuration: 10;
        readonly criticalMaterials: readonly ["tijolo", "cimento", "areia", "cal"];
    };
};
export declare const PROGRESS_PHOTO_TAGS: {
    readonly construction: readonly ["fundação", "estrutura", "alvenaria", "telhado", "acabamento"];
    readonly quality: readonly ["excelente", "bom", "regular", "problema", "retrabalho"];
    readonly weather: readonly ["sol", "chuva", "nublado", "adequado", "inadequado"];
    readonly workers: readonly ["equipe-completa", "poucos-trabalhadores", "sem-trabalhadores"];
    readonly materials: readonly ["materiais-organizados", "falta-material", "desperdício"];
    readonly safety: readonly ["epi-ok", "falta-epi", "area-segura", "risco-segurança"];
    readonly progress: readonly ["no-prazo", "atrasado", "adiantado", "conforme-planejado"];
};
export type ProgressPhotoTag = keyof typeof PROGRESS_PHOTO_TAGS;
//# sourceMappingURL=progress.d.ts.map