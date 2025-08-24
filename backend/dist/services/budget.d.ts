import { Budget, Expense, BudgetAnalytics, CreateBudgetRequest, UpdateBudgetRequest, CreateExpenseRequest, ExpenseQueryParams, BudgetReport, BudgetReportRequest } from '../types/budget';
export declare class BudgetService {
    private budgetLogger;
    createBudget(userId: string, request: CreateBudgetRequest): Promise<Budget>;
    getBudgetByProject(projectId: string, userId: string): Promise<Budget | null>;
    updateBudget(projectId: string, userId: string, request: UpdateBudgetRequest): Promise<Budget>;
    createExpense(userId: string, request: CreateExpenseRequest): Promise<Expense>;
    getExpenses(userId: string, params: ExpenseQueryParams): Promise<{
        expenses: Expense[];
        pagination: {
            total: number;
            limit: number;
            offset: number;
            hasMore: boolean;
        };
    }>;
    getBudgetAnalytics(projectId: string, userId: string): Promise<BudgetAnalytics>;
    generateBudgetReport(userId: string, request: BudgetReportRequest): Promise<BudgetReport>;
    private updateSpentAmounts;
    private checkBudgetAlerts;
    private calculateBudgetHealth;
    private generateRecommendations;
    private mapDatabaseRowToBudget;
    private mapDatabaseRowToExpense;
    private mapDatabaseRowToBudgetAlert;
}
export declare const budgetService: BudgetService;
//# sourceMappingURL=budget.d.ts.map