export interface Budget {
  id: string;
  projectId: string;
  totalBudget: number;
  spentAmount: number;
  remainingAmount: number;
  budgetPercentageUsed: number;
  currency: string;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface BudgetCategory {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  budgetedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentageUsed: number;
  categoryType: 'material' | 'labor' | 'equipment' | 'permit' | 'other';
  icon?: string;
  color?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id: string;
  projectId: string;
  categoryId?: string;
  materialId?: string;
  phaseId?: string;
  description: string;
  amount: number;
  expenseDate: Date;
  expenseType: 'material' | 'labor' | 'equipment' | 'permit' | 'transport' | 'food' | 'other';
  paymentMethod: 'cash' | 'card' | 'pix' | 'bank_transfer' | 'check' | 'credit';
  supplier?: string;
  receiptUrl?: string;
  invoiceNumber?: string;
  tags?: string[];
  notes?: string;
  isVerified: boolean;
  verifiedAt?: Date;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BudgetAlert {
  id: string;
  projectId: string;
  categoryId?: string;
  alertType: 'budget_exceeded' | 'budget_warning' | 'unusual_expense' | 'budget_milestone';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  percentage?: number;
  amount?: number;
  threshold?: number;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

export interface BudgetAnalytics {
  projectId: string;
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  percentageUsed: number;
  averageDailySpend: number;
  projectedCompletion: Date;
  isOverBudget: boolean;
  budgetHealth: 'excellent' | 'good' | 'warning' | 'critical';
  
  // Category breakdown
  categoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    budgeted: number;
    spent: number;
    remaining: number;
    percentage: number;
  }>;

  // Phase spending
  phaseSpending: Array<{
    phaseId: string;
    phaseName: string;
    budgeted: number;
    spent: number;
    remaining: number;
    percentage: number;
  }>;

  // Monthly trends
  monthlyTrends: Array<{
    month: string;
    year: number;
    budgeted: number;
    spent: number;
    expenseCount: number;
  }>;

  // Top expenses
  topExpenses: Array<{
    expenseId: string;
    description: string;
    amount: number;
    expenseDate: Date;
    category: string;
  }>;

  // Spending patterns
  spendingByType: Array<{
    expenseType: string;
    amount: number;
    percentage: number;
    count: number;
  }>;

  // Projections
  projections: {
    estimatedTotal: number;
    estimatedOverrun: number;
    estimatedCompletion: Date;
    burnRate: number; // Daily spending rate
    daysRemaining: number;
  };
}

export interface CreateBudgetRequest {
  projectId: string;
  totalBudget: number;
  categories?: Array<{
    name: string;
    budgetedAmount: number;
    categoryType: 'material' | 'labor' | 'equipment' | 'permit' | 'other';
    description?: string;
  }>;
}

export interface UpdateBudgetRequest {
  totalBudget?: number;
  categories?: Array<{
    id?: string;
    name: string;
    budgetedAmount: number;
    categoryType: 'material' | 'labor' | 'equipment' | 'permit' | 'other';
    description?: string;
    isActive?: boolean;
  }>;
}

export interface CreateExpenseRequest {
  projectId: string;
  categoryId?: string;
  materialId?: string;
  phaseId?: string;
  description: string;
  amount: number;
  expenseDate: Date;
  expenseType: 'material' | 'labor' | 'equipment' | 'permit' | 'transport' | 'food' | 'other';
  paymentMethod: 'cash' | 'card' | 'pix' | 'bank_transfer' | 'check' | 'credit';
  supplier?: string;
  receiptUrl?: string;
  invoiceNumber?: string;
  tags?: string[];
  notes?: string;
}

export interface UpdateExpenseRequest {
  categoryId?: string;
  materialId?: string;
  phaseId?: string;
  description?: string;
  amount?: number;
  expenseDate?: Date;
  expenseType?: 'material' | 'labor' | 'equipment' | 'permit' | 'transport' | 'food' | 'other';
  paymentMethod?: 'cash' | 'card' | 'pix' | 'bank_transfer' | 'check' | 'credit';
  supplier?: string;
  receiptUrl?: string;
  invoiceNumber?: string;
  tags?: string[];
  notes?: string;
  isVerified?: boolean;
}

export interface ExpenseQueryParams {
  projectId?: string;
  categoryId?: string;
  materialId?: string;
  phaseId?: string;
  expenseType?: string;
  paymentMethod?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  supplier?: string;
  tags?: string[];
  isVerified?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'expenseDate' | 'amount' | 'description' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface BudgetReportRequest {
  projectId: string;
  startDate?: string;
  endDate?: string;
  includeProjections?: boolean;
  includeCategoryBreakdown?: boolean;
  includePhaseAnalysis?: boolean;
  includeAlerts?: boolean;
  format?: 'summary' | 'detailed' | 'financial';
}

export interface BudgetReport {
  projectId: string;
  projectName: string;
  reportPeriod: {
    startDate: Date;
    endDate: Date;
  };
  summary: {
    totalBudget: number;
    totalSpent: number;
    remainingBudget: number;
    percentageUsed: number;
    budgetHealth: string;
    projectedOverrun: number;
  };
  categories?: Array<{
    name: string;
    budgeted: number;
    spent: number;
    variance: number;
    variancePercentage: number;
  }>;
  phases?: Array<{
    name: string;
    budgeted: number;
    spent: number;
    variance: number;
    progress: number;
  }>;
  trends: Array<{
    period: string;
    spent: number;
    cumulative: number;
  }>;
  alerts?: BudgetAlert[];
  recommendations: string[];
  generatedAt: Date;
}

// Brazilian construction budget defaults
export const DEFAULT_BUDGET_CATEGORIES = [
  {
    name: 'Material de Construção',
    categoryType: 'material' as const,
    percentage: 40, // 40% of total budget
    icon: '🏗️',
    color: '#f59e0b',
    description: 'Cimento, tijolo, ferro, areia, brita, etc.'
  },
  {
    name: 'Mão de Obra',
    categoryType: 'labor' as const,
    percentage: 35, // 35% of total budget
    icon: '👷',
    color: '#ef4444',
    description: 'Pedreiro, servente, eletricista, encanador, etc.'
  },
  {
    name: 'Instalações',
    categoryType: 'material' as const,
    percentage: 15, // 15% of total budget
    icon: '⚡',
    color: '#3b82f6',
    description: 'Elétrica, hidráulica, gás, etc.'
  },
  {
    name: 'Acabamentos',
    categoryType: 'material' as const,
    percentage: 8, // 8% of total budget
    icon: '🎨',
    color: '#10b981',
    description: 'Tinta, piso, azulejo, portas, janelas, etc.'
  },
  {
    name: 'Alvarás e Documentação',
    categoryType: 'permit' as const,
    percentage: 2, // 2% of total budget
    icon: '📋',
    color: '#8b5cf6',
    description: 'Licenças, alvarás, taxas, etc.'
  }
] as const;

// Payment method configurations for Brazil
export const PAYMENT_METHODS = {
  cash: 'Dinheiro',
  card: 'Cartão',
  pix: 'PIX',
  bank_transfer: 'Transferência Bancária',
  check: 'Cheque',
  credit: 'Crediário/Financiamento'
} as const;

// Expense type configurations
export const EXPENSE_TYPES = {
  material: 'Material',
  labor: 'Mão de Obra',
  equipment: 'Equipamento',
  permit: 'Alvará/Taxa',
  transport: 'Transporte',
  food: 'Alimentação',
  other: 'Outros'
} as const;