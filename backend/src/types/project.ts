import { z } from 'zod';

// Project creation schema
export const createProjectSchema = z.object({
  name: z.string()
    .min(2, 'Nome do projeto deve ter pelo menos 2 caracteres')
    .max(100, 'Nome do projeto deve ter no máximo 100 caracteres')
    .default('Minha Obra'),
  
  type: z.enum(['house', 'apartment', 'commercial'], {
    errorMap: () => ({ message: 'Tipo deve ser: casa, apartamento ou comercial' })
  }).default('house'),
  
  totalBudget: z.number()
    .positive('Orçamento deve ser um valor positivo')
    .max(999999999, 'Orçamento muito alto'),
  
  startDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de início inválida')
    .transform((date) => new Date(date)),
  
  expectedEndDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de término inválida')
    .transform((date) => new Date(date))
    .optional(),
  
  address: z.string()
    .max(500, 'Endereço deve ter no máximo 500 caracteres')
    .optional(),
  
  areaM2: z.number()
    .positive('Área deve ser um valor positivo')
    .max(999999, 'Área muito grande')
    .optional(),
});

// Project update schema
export const updateProjectSchema = z.object({
  name: z.string()
    .min(2, 'Nome do projeto deve ter pelo menos 2 caracteres')
    .max(100, 'Nome do projeto deve ter no máximo 100 caracteres')
    .optional(),
  
  type: z.enum(['house', 'apartment', 'commercial'], {
    errorMap: () => ({ message: 'Tipo deve ser: casa, apartamento ou comercial' })
  }).optional(),
  
  totalBudget: z.number()
    .positive('Orçamento deve ser um valor positivo')
    .max(999999999, 'Orçamento muito alto')
    .optional(),
  
  startDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de início inválida')
    .transform((date) => new Date(date))
    .optional(),
  
  expectedEndDate: z.string()
    .refine((date) => !isNaN(Date.parse(date)), 'Data de término inválida')
    .transform((date) => new Date(date))
    .optional(),
  
  address: z.string()
    .max(500, 'Endereço deve ter no máximo 500 caracteres')
    .optional(),
  
  areaM2: z.number()
    .positive('Área deve ser um valor positivo')
    .max(999999, 'Área muito grande')
    .optional(),
  
  status: z.enum(['planning', 'active', 'paused', 'completed', 'cancelled'], {
    errorMap: () => ({ message: 'Status inválido' })
  }).optional(),
});

// Project query filters schema
export const projectQuerySchema = z.object({
  status: z.enum(['planning', 'active', 'paused', 'completed', 'cancelled']).optional(),
  type: z.enum(['house', 'apartment', 'commercial']).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  sortBy: z.enum(['name', 'startDate', 'createdAt', 'progressPercentage']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Type definitions
export type CreateProjectRequest = z.infer<typeof createProjectSchema>;
export type UpdateProjectRequest = z.infer<typeof updateProjectSchema>;
export type ProjectQueryParams = z.infer<typeof projectQuerySchema>;

// Project interface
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

// Phase interface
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

// Project with phases and statistics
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

// Project dashboard summary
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

// Project statistics interface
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

// Default construction phases
export const DEFAULT_PHASES = [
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
export const PROJECT_TYPE_LABELS = {
  house: 'Casa',
  apartment: 'Apartamento',
  commercial: 'Comercial'
} as const;

// Project status labels for UI
export const PROJECT_STATUS_LABELS = {
  planning: 'Planejamento',
  active: 'Em Andamento',
  paused: 'Pausado',
  completed: 'Concluído',
  cancelled: 'Cancelado'
} as const;

// Phase status labels for UI
export const PHASE_STATUS_LABELS = {
  not_started: 'Não Iniciado',
  in_progress: 'Em Andamento',
  completed: 'Concluído'
} as const;