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
    categoryBreakdown: Array<{
        categoryId: string;
        categoryName: string;
        budgeted: number;
        spent: number;
        remaining: number;
        percentage: number;
    }>;
    phaseSpending: Array<{
        phaseId: string;
        phaseName: string;
        budgeted: number;
        spent: number;
        remaining: number;
        percentage: number;
    }>;
    monthlyTrends: Array<{
        month: string;
        year: number;
        budgeted: number;
        spent: number;
        expenseCount: number;
    }>;
    topExpenses: Array<{
        expenseId: string;
        description: string;
        amount: number;
        expenseDate: Date;
        category: string;
    }>;
    spendingByType: Array<{
        expenseType: string;
        amount: number;
        percentage: number;
        count: number;
    }>;
    projections: {
        estimatedTotal: number;
        estimatedOverrun: number;
        estimatedCompletion: Date;
        burnRate: number;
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
export declare const DEFAULT_BUDGET_CATEGORIES: readonly [{
    readonly name: "Material de Construção";
    readonly categoryType: "material";
    readonly percentage: 40;
    readonly icon: "🏗️";
    readonly color: "#f59e0b";
    readonly description: "Cimento, tijolo, ferro, areia, brita, etc.";
}, {
    readonly name: "Mão de Obra";
    readonly categoryType: "labor";
    readonly percentage: 35;
    readonly icon: "👷";
    readonly color: "#ef4444";
    readonly description: "Pedreiro, servente, eletricista, encanador, etc.";
}, {
    readonly name: "Instalações";
    readonly categoryType: "material";
    readonly percentage: 15;
    readonly icon: "⚡";
    readonly color: "#3b82f6";
    readonly description: "Elétrica, hidráulica, gás, etc.";
}, {
    readonly name: "Acabamentos";
    readonly categoryType: "material";
    readonly percentage: 8;
    readonly icon: "🎨";
    readonly color: "#10b981";
    readonly description: "Tinta, piso, azulejo, portas, janelas, etc.";
}, {
    readonly name: "Alvarás e Documentação";
    readonly categoryType: "permit";
    readonly percentage: 2;
    readonly icon: "📋";
    readonly color: "#8b5cf6";
    readonly description: "Licenças, alvarás, taxas, etc.";
}];
export declare const PAYMENT_METHODS: {
    readonly cash: "Dinheiro";
    readonly card: "Cartão";
    readonly pix: "PIX";
    readonly bank_transfer: "Transferência Bancária";
    readonly check: "Cheque";
    readonly credit: "Crediário/Financiamento";
};
export declare const EXPENSE_TYPES: {
    readonly material: "Material";
    readonly labor: "Mão de Obra";
    readonly equipment: "Equipamento";
    readonly permit: "Alvará/Taxa";
    readonly transport: "Transporte";
    readonly food: "Alimentação";
    readonly other: "Outros";
};
//# sourceMappingURL=budget.d.ts.map