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
  
  // Timeline analysis
  projectDuration: number; // days since start
  estimatedTotalDuration: number;
  actualVsEstimated: number; // percentage difference
  
  // Progress velocity
  progressVelocity: number; // percentage per day
  recentVelocity: number; // last 7 days
  velocityTrend: 'increasing' | 'stable' | 'decreasing';
  
  // Photo analysis
  totalPhotos: number;
  photosLastWeek: number;
  photosPerPhase: Record<string, number>;
  averagePhotosPerUpdate: number;
  
  // Quality metrics
  averageQualityScore: number;
  qualityTrend: 'improving' | 'stable' | 'declining';
  issuesReported: number;
  
  // Schedule analysis
  onSchedulePhases: number;
  delayedPhases: number;
  averageDelay: number; // days
  criticalDelays: Array<{
    phaseId: string;
    phaseName: string;
    delayDays: number;
    impact: 'low' | 'medium' | 'high';
  }>;
  
  // Predictions
  estimatedCompletion: Date;
  confidenceLevel: number; // 0-100
  riskFactors: Array<{
    type: 'weather' | 'materials' | 'workers' | 'quality' | 'budget';
    level: 'low' | 'medium' | 'high';
    description: string;
  }>;
}

export interface CreateProgressPhotoRequest {
  projectId: string;
  phaseId: string;
  file: string; // Base64 encoded image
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
    file: string; // Base64 encoded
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

// Brazilian construction workflow templates
export const CONSTRUCTION_PHASES_PROGRESS_TEMPLATES = {
  'Fundação': {
    milestones: [
      { percentage: 25, description: 'Escavação concluída' },
      { percentage: 50, description: 'Armação posicionada' },
      { percentage: 75, description: 'Concretagem realizada' },
      { percentage: 100, description: 'Cura do concreto finalizada' }
    ],
    qualityChecks: [
      { percentage: 50, description: 'Verificar alinhamento da armação' },
      { percentage: 75, description: 'Controlar slump do concreto' },
      { percentage: 100, description: 'Testar resistência do concreto' }
    ],
    estimatedDuration: 7, // days
    criticalMaterials: ['cimento', 'ferro', 'areia', 'brita']
  },
  'Estrutura': {
    milestones: [
      { percentage: 20, description: 'Pilares do térreo concluídos' },
      { percentage: 40, description: 'Vigas do térreo finalizadas' },
      { percentage: 60, description: 'Laje do térreo executada' },
      { percentage: 80, description: 'Estrutura do pavimento superior' },
      { percentage: 100, description: 'Estrutura totalmente concluída' }
    ],
    qualityChecks: [
      { percentage: 20, description: 'Verificar prumo dos pilares' },
      { percentage: 60, description: 'Testar nivelamento da laje' },
      { percentage: 100, description: 'Inspeção estrutural geral' }
    ],
    estimatedDuration: 14,
    criticalMaterials: ['cimento', 'ferro', 'forma', 'escoramento']
  },
  'Alvenaria': {
    milestones: [
      { percentage: 30, description: 'Paredes externas elevadas' },
      { percentage: 60, description: 'Divisórias internas concluídas' },
      { percentage: 90, description: 'Vãos para portas e janelas' },
      { percentage: 100, description: 'Alvenaria finalizada' }
    ],
    qualityChecks: [
      { percentage: 30, description: 'Verificar alinhamento das paredes' },
      { percentage: 60, description: 'Conferir esquadrias dos vãos' },
      { percentage: 90, description: 'Testar prumo e nível' }
    ],
    estimatedDuration: 10,
    criticalMaterials: ['tijolo', 'cimento', 'areia', 'cal']
  }
} as const;

// Photo analysis tags for Brazilian construction
export const PROGRESS_PHOTO_TAGS = {
  construction: ['fundação', 'estrutura', 'alvenaria', 'telhado', 'acabamento'],
  quality: ['excelente', 'bom', 'regular', 'problema', 'retrabalho'],
  weather: ['sol', 'chuva', 'nublado', 'adequado', 'inadequado'],
  workers: ['equipe-completa', 'poucos-trabalhadores', 'sem-trabalhadores'],
  materials: ['materiais-organizados', 'falta-material', 'desperdício'],
  safety: ['epi-ok', 'falta-epi', 'area-segura', 'risco-segurança'],
  progress: ['no-prazo', 'atrasado', 'adiantado', 'conforme-planejado']
} as const;

export type ProgressPhotoTag = keyof typeof PROGRESS_PHOTO_TAGS;