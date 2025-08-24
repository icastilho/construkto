import { FastifyRequest, FastifyReply } from 'fastify';
import { CreateBudgetRequest, UpdateBudgetRequest, CreateExpenseRequest, UpdateExpenseRequest, ExpenseQueryParams, BudgetReportRequest } from '../types/budget';
export declare class BudgetController {
    private budgetLogger;
    createBudget(request: FastifyRequest<{
        Body: CreateBudgetRequest;
    }>, reply: FastifyReply): Promise<void>;
    getBudget(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    updateBudget(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
        Body: UpdateBudgetRequest;
    }>, reply: FastifyReply): Promise<void>;
    createExpense(request: FastifyRequest<{
        Body: CreateExpenseRequest;
    }>, reply: FastifyReply): Promise<void>;
    getExpenses(request: FastifyRequest<{
        Querystring: ExpenseQueryParams;
    }>, reply: FastifyReply): Promise<void>;
    updateExpense(request: FastifyRequest<{
        Params: {
            id: string;
        };
        Body: UpdateExpenseRequest;
    }>, reply: FastifyReply): Promise<void>;
    deleteExpense(request: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getBudgetAnalytics(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    generateBudgetReport(request: FastifyRequest<{
        Body: BudgetReportRequest;
    }>, reply: FastifyReply): Promise<void>;
    getProjectExpenses(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
        Querystring: Partial<ExpenseQueryParams>;
    }>, reply: FastifyReply): Promise<void>;
    createExpenseFromReceipt(request: FastifyRequest<{
        Body: {
            projectId: string;
            receiptUrl: string;
            supplierName?: string;
            totalAmount: number;
            expenseDate: Date;
            description?: string;
            categoryId?: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getBudgetDashboard(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const _default: BudgetController;
export default _default;
//# sourceMappingURL=budget.d.ts.map