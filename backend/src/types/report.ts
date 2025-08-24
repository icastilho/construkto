export interface WeeklyReport {
  id: string;
  projectId: string;
  projectName: string;
  reportWeek: string; // YYYY-WW format
  startDate: Date;
  endDate: Date;
  generatedAt: Date;
  
  // Summary metrics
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

  // Phase progress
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

  // Financial summary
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

  // Progress highlights
  highlights: {
    majorMilestones: string[];
    completedTasks: string[];
    qualityIssues: string[];
    weatherImpacts: string[];
    materialDeliveries: string[];
  };

  // Photos and media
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

  // Schedule and timeline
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

  // Quality and safety
  quality: {
    averageQualityScore: number;
    qualityTrend: 'improving' | 'stable' | 'declining';
    inspectionsPassed: number;
    inspectionsFailed: number;
    safetyIncidents: number;
    complianceIssues: string[];
  };

  // Weather and external factors
  conditions: {
    workableDays: number;
    totalDays: number;
    weatherDelays: number;
    averageTemperature: number;
    rainyDays: number;
    workConditionRating: 'excellent' | 'good' | 'fair' | 'poor';
  };

  // Recommendations and next steps
  recommendations: {
    immediate: string[];
    nextWeek: string[];
    longerTerm: string[];
    budgetOptimizations: string[];
    scheduleAdjustments: string[];
  };

  // Stakeholder summary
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
  reportMonth: string; // YYYY-MM format
  startDate: Date;
  endDate: Date;
  generatedAt: Date;

  // Monthly overview
  overview: {
    monthlyProgress: number;
    phasesCompleted: number;
    totalExpenses: number;
    budgetUtilization: number;
    photosCount: number;
    workDays: number;
    qualityScore: number;
  };

  // Weekly breakdown
  weeklyBreakdown: Array<{
    weekNumber: number;
    weekStart: Date;
    weekEnd: Date;
    progressDelta: number;
    expenses: number;
    photosCount: number;
    majorEvents: string[];
  }>;

  // Financial analysis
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

  // Performance metrics
  performance: {
    schedulePerformance: number; // % on time
    qualityPerformance: number; // average quality score
    budgetPerformance: number; // % under budget
    productivityMetrics: {
      progressPerDay: number;
      photosPerDay: number;
      expensesPerDay: number;
    };
  };

  // Executive summary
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
  frequency: string; // cron expression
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
  month: string; // YYYY-MM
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
  
  // Trends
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
  
  // Report engagement
  reportViews: number;
  avgViewTime: number;
  mostViewedSections: string[];
  
  // Performance indicators
  kpis: {
    scheduleCompliance: number;
    budgetCompliance: number;
    qualityCompliance: number;
    reportingConsistency: number;
  };
}

// Brazilian construction reporting standards
export const REPORT_SECTIONS = {
  summary: {
    name: 'Resumo Executivo',
    description: 'Visão geral do progresso da obra',
    required: true
  },
  phases: {
    name: 'Progresso por Fase',
    description: 'Detalhamento do avanço de cada etapa',
    required: true
  },
  budget: {
    name: 'Controle Orçamentário',
    description: 'Análise financeira e gastos',
    required: true
  },
  quality: {
    name: 'Controle de Qualidade',
    description: 'Inspeções e conformidade',
    required: false
  },
  schedule: {
    name: 'Cronograma',
    description: 'Prazos e marcos importantes',
    required: true
  },
  photos: {
    name: 'Registro Fotográfico',
    description: 'Documentação visual do progresso',
    required: false
  },
  materials: {
    name: 'Controle de Materiais',
    description: 'Entregas e utilização de materiais',
    required: false
  },
  safety: {
    name: 'Segurança no Trabalho',
    description: 'Incidentes e medidas de segurança',
    required: false
  },
  compliance: {
    name: 'Conformidade Legal',
    description: 'Alvarás, licenças e regulamentações',
    required: false
  },
  recommendations: {
    name: 'Recomendações',
    description: 'Sugestões para próximas semanas',
    required: true
  }
} as const;

// Report delivery methods for Brazil
export const DELIVERY_METHODS = {
  email: {
    name: 'E-mail',
    description: 'Envio automático por e-mail',
    formats: ['pdf', 'html']
  },
  whatsapp: {
    name: 'WhatsApp Business',
    description: 'Resumo via WhatsApp',
    formats: ['summary', 'photos']
  },
  portal: {
    name: 'Portal do Cliente',
    description: 'Disponível no portal web',
    formats: ['interactive', 'pdf']
  },
  print: {
    name: 'Impressão',
    description: 'Relatório formatado para impressão',
    formats: ['pdf']
  }
} as const;

export type ReportSection = keyof typeof REPORT_SECTIONS;
export type DeliveryMethod = keyof typeof DELIVERY_METHODS;