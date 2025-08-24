export interface WeeklyReport {
    id: string;
    projectId: string;
    projectName: string;
    reportWeek: string;
    startDate: Date;
    endDate: Date;
    generatedAt: Date;
    summary: {
        overallProgress: number;
        weeklyProgress: number;
        phasesCompleted: number;
        totalPhases: number;
        photosThisWeek: number;
        totalPhotos: number;
        expensesThisWeek: number;
        totalExpenses: number;
        budgetUsed: number;
        budgetRemaining: number;
    };
    phases: Array<{
        phaseId: string;
        phaseName: string;
        progressStart: number;
        progressEnd: number;
        progressDelta: number;
        status: 'not_started' | 'in_progress' | 'completed';
        photosCount: number;
        issuesCount: number;
        keyAchievements: string[];
        nextWeekGoals: string[];
    }>;
    budget: {
        totalBudget: number;
        spentThisWeek: number;
        totalSpent: number;
        remainingBudget: number;
        weeklyExpenses: Array<{
            categoryName: string;
            amount: number;
            percentage: number;
        }>;
        budgetAlerts: Array<{
            type: string;
            message: string;
            severity: 'low' | 'medium' | 'high' | 'critical';
        }>;
    };
    highlights: {
        majorMilestones: string[];
        completedTasks: string[];
        qualityIssues: string[];
        weatherImpacts: string[];
        materialDeliveries: string[];
    };
    media: {
        featuredPhotos: Array<{
            photoId: string;
            photoUrl: string;
            phaseName: string;
            description: string;
            takenAt: Date;
        }>;
        beforeAfterComparisons: Array<{
            beforePhotoUrl: string;
            afterPhotoUrl: string;
            phaseName: string;
            description: string;
        }>;
    };
    schedule: {
        isOnSchedule: boolean;
        delayDays: number;
        estimatedCompletion: Date;
        upcomingMilestones: Array<{
            phaseName: string;
            milestone: string;
            expectedDate: Date;
        }>;
        criticalPath: string[];
    };
    quality: {
        averageQualityScore: number;
        qualityTrend: 'improving' | 'stable' | 'declining';
        inspectionsPassed: number;
        inspectionsFailed: number;
        safetyIncidents: number;
        complianceIssues: string[];
    };
    conditions: {
        workableDays: number;
        totalDays: number;
        weatherDelays: number;
        averageTemperature: number;
        rainyDays: number;
        workConditionRating: 'excellent' | 'good' | 'fair' | 'poor';
    };
    recommendations: {
        immediate: string[];
        nextWeek: string[];
        longerTerm: string[];
        budgetOptimizations: string[];
        scheduleAdjustments: string[];
    };
    stakeholderSummary: {
        ownerMessage: string;
        contractorNotes: string[];
        supplierUpdates: string[];
        permitStatus: string[];
    };
    createdAt: Date;
    updatedAt: Date;
}
export interface MonthlyReport {
    id: string;
    projectId: string;
    projectName: string;
    reportMonth: string;
    startDate: Date;
    endDate: Date;
    generatedAt: Date;
    overview: {
        monthlyProgress: number;
        phasesCompleted: number;
        totalExpenses: number;
        budgetUtilization: number;
        photosCount: number;
        workDays: number;
        qualityScore: number;
    };
    weeklyBreakdown: Array<{
        weekNumber: number;
        weekStart: Date;
        weekEnd: Date;
        progressDelta: number;
        expenses: number;
        photosCount: number;
        majorEvents: string[];
    }>;
    financialAnalysis: {
        budgetVariance: number;
        costPerSquareMeter: number;
        expensesByCategory: Array<{
            category: string;
            budgeted: number;
            actual: number;
            variance: number;
            variancePercentage: number;
        }>;
        cashFlowProjection: Array<{
            month: string;
            projected: number;
            actual?: number;
        }>;
    };
    performance: {
        schedulePerformance: number;
        qualityPerformance: number;
        budgetPerformance: number;
        productivityMetrics: {
            progressPerDay: number;
            photosPerDay: number;
            expensesPerDay: number;
        };
    };
    executiveSummary: {
        keyAccomplishments: string[];
        majorChallenges: string[];
        riskMitigation: string[];
        nextMonthObjectives: string[];
        budgetForecast: string;
        scheduleOutlook: string;
    };
    createdAt: Date;
    updatedAt: Date;
}
export interface ReportTemplate {
    id: string;
    name: string;
    type: 'weekly' | 'monthly' | 'milestone' | 'custom';
    description: string;
    sections: Array<{
        id: string;
        name: string;
        order: number;
        enabled: boolean;
        config: Record<string, any>;
    }>;
    isDefault: boolean;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface ReportSchedule {
    id: string;
    projectId: string;
    templateId: string;
    type: 'weekly' | 'monthly';
    frequency: string;
    isActive: boolean;
    nextRun: Date;
    lastRun?: Date;
    recipients: Array<{
        email: string;
        role: 'owner' | 'contractor' | 'supervisor' | 'observer';
        format: 'pdf' | 'email' | 'both';
    }>;
    settings: {
        includePhotos: boolean;
        includeFinancials: boolean;
        language: 'pt-BR' | 'en-US';
        format: 'standard' | 'executive' | 'detailed';
    };
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface CreateWeeklyReportRequest {
    projectId: string;
    weekStart: Date;
    weekEnd: Date;
    templateId?: string;
    includePhotos?: boolean;
    includeFinancials?: boolean;
    customSections?: string[];
}
export interface CreateMonthlyReportRequest {
    projectId: string;
    month: string;
    templateId?: string;
    includeExecutiveSummary?: boolean;
    includeFinancialAnalysis?: boolean;
    includePerformanceMetrics?: boolean;
}
export interface ReportQueryParams {
    projectId?: string;
    type?: 'weekly' | 'monthly' | 'milestone';
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
    sortBy?: 'generatedAt' | 'reportWeek' | 'reportMonth';
    sortOrder?: 'asc' | 'desc';
}
export interface ReportAnalytics {
    projectId: string;
    totalReports: number;
    weeklyReports: number;
    monthlyReports: number;
    lastReportDate: Date;
    progressTrend: Array<{
        period: string;
        progress: number;
        target: number;
    }>;
    budgetTrend: Array<{
        period: string;
        spent: number;
        budgeted: number;
    }>;
    qualityTrend: Array<{
        period: string;
        score: number;
        issues: number;
    }>;
    reportViews: number;
    avgViewTime: number;
    mostViewedSections: string[];
    kpis: {
        scheduleCompliance: number;
        budgetCompliance: number;
        qualityCompliance: number;
        reportingConsistency: number;
    };
}
export declare const REPORT_SECTIONS: {
    readonly summary: {
        readonly name: "Resumo Executivo";
        readonly description: "Visão geral do progresso da obra";
        readonly required: true;
    };
    readonly phases: {
        readonly name: "Progresso por Fase";
        readonly description: "Detalhamento do avanço de cada etapa";
        readonly required: true;
    };
    readonly budget: {
        readonly name: "Controle Orçamentário";
        readonly description: "Análise financeira e gastos";
        readonly required: true;
    };
    readonly quality: {
        readonly name: "Controle de Qualidade";
        readonly description: "Inspeções e conformidade";
        readonly required: false;
    };
    readonly schedule: {
        readonly name: "Cronograma";
        readonly description: "Prazos e marcos importantes";
        readonly required: true;
    };
    readonly photos: {
        readonly name: "Registro Fotográfico";
        readonly description: "Documentação visual do progresso";
        readonly required: false;
    };
    readonly materials: {
        readonly name: "Controle de Materiais";
        readonly description: "Entregas e utilização de materiais";
        readonly required: false;
    };
    readonly safety: {
        readonly name: "Segurança no Trabalho";
        readonly description: "Incidentes e medidas de segurança";
        readonly required: false;
    };
    readonly compliance: {
        readonly name: "Conformidade Legal";
        readonly description: "Alvarás, licenças e regulamentações";
        readonly required: false;
    };
    readonly recommendations: {
        readonly name: "Recomendações";
        readonly description: "Sugestões para próximas semanas";
        readonly required: true;
    };
};
export declare const DELIVERY_METHODS: {
    readonly email: {
        readonly name: "E-mail";
        readonly description: "Envio automático por e-mail";
        readonly formats: readonly ["pdf", "html"];
    };
    readonly whatsapp: {
        readonly name: "WhatsApp Business";
        readonly description: "Resumo via WhatsApp";
        readonly formats: readonly ["summary", "photos"];
    };
    readonly portal: {
        readonly name: "Portal do Cliente";
        readonly description: "Disponível no portal web";
        readonly formats: readonly ["interactive", "pdf"];
    };
    readonly print: {
        readonly name: "Impressão";
        readonly description: "Relatório formatado para impressão";
        readonly formats: readonly ["pdf"];
    };
};
export type ReportSection = keyof typeof REPORT_SECTIONS;
export type DeliveryMethod = keyof typeof DELIVERY_METHODS;
//# sourceMappingURL=report.d.ts.map