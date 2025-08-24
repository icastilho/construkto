"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BudgetController = void 0;
const budget_1 = require("../services/budget");
const logger_1 = require("../utils/logger");
class BudgetController {
    constructor() {
        this.budgetLogger = logger_1.logger.child({ module: 'budget-controller' });
    }
    // Create budget for project
    async createBudget(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const budgetData = request.body;
            // Validate total budget
            if (budgetData.totalBudget <= 0) {
                return reply.status(400).send({
                    success: false,
                    message: 'Orçamento total deve ser maior que zero'
                });
            }
            this.budgetLogger.info('Creating budget', {
                projectId: budgetData.projectId,
                totalBudget: budgetData.totalBudget,
                userId: request.user.id,
                categoriesCount: budgetData.categories?.length || 0,
                operation: 'CREATE_BUDGET'
            });
            const budget = await budget_1.budgetService.createBudget(request.user.id, budgetData);
            this.budgetLogger.info('Budget created successfully', {
                budgetId: budget.id,
                projectId: budgetData.projectId,
                totalBudget: budget.totalBudget,
                userId: request.user.id,
                operation: 'CREATE_BUDGET'
            });
            reply.status(201).send({
                success: true,
                data: budget,
                message: 'Orçamento criado com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Budget creation failed', {
                projectId: request.body?.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'CREATE_BUDGET'
            });
            throw error;
        }
    }
    // Get budget by project ID
    async getBudget(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            const budget = await budget_1.budgetService.getBudgetByProject(projectId, request.user.id);
            if (!budget) {
                return reply.status(404).send({
                    success: false,
                    message: 'Orçamento não encontrado'
                });
            }
            reply.status(200).send({
                success: true,
                data: budget,
                message: 'Orçamento obtido com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Get budget failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_BUDGET'
            });
            throw error;
        }
    }
    // Update budget
    async updateBudget(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            const updateData = request.body;
            this.budgetLogger.info('Updating budget', {
                projectId,
                userId: request.user.id,
                totalBudget: updateData.totalBudget,
                categoriesCount: updateData.categories?.length || 0,
                operation: 'UPDATE_BUDGET'
            });
            const budget = await budget_1.budgetService.updateBudget(projectId, request.user.id, updateData);
            this.budgetLogger.info('Budget updated successfully', {
                projectId,
                userId: request.user.id,
                totalBudget: budget.totalBudget,
                operation: 'UPDATE_BUDGET'
            });
            reply.status(200).send({
                success: true,
                data: budget,
                message: 'Orçamento atualizado com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Budget update failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'UPDATE_BUDGET'
            });
            throw error;
        }
    }
    // Create expense
    async createExpense(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const expenseData = request.body;
            // Validate expense amount
            if (expenseData.amount <= 0) {
                return reply.status(400).send({
                    success: false,
                    message: 'Valor do gasto deve ser maior que zero'
                });
            }
            this.budgetLogger.info('Creating expense', {
                projectId: expenseData.projectId,
                amount: expenseData.amount,
                expenseType: expenseData.expenseType,
                userId: request.user.id,
                operation: 'CREATE_EXPENSE'
            });
            const expense = await budget_1.budgetService.createExpense(request.user.id, expenseData);
            this.budgetLogger.info('Expense created successfully', {
                expenseId: expense.id,
                projectId: expenseData.projectId,
                amount: expense.amount,
                userId: request.user.id,
                operation: 'CREATE_EXPENSE'
            });
            reply.status(201).send({
                success: true,
                data: expense,
                message: 'Gasto registrado com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Expense creation failed', {
                projectId: request.body?.projectId,
                amount: request.body?.amount,
                userId: request.user?.id,
                error: error.message,
                operation: 'CREATE_EXPENSE'
            });
            throw error;
        }
    }
    // Get expenses with filtering
    async getExpenses(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const queryParams = request.query;
            const result = await budget_1.budgetService.getExpenses(request.user.id, queryParams);
            reply.status(200).send({
                success: true,
                data: result.expenses,
                pagination: result.pagination,
                message: 'Gastos obtidos com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Get expenses failed', {
                userId: request.user?.id,
                queryParams: request.query,
                error: error.message,
                operation: 'GET_EXPENSES'
            });
            throw error;
        }
    }
    // Update expense
    async updateExpense(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { id: expenseId } = request.params;
            const updateData = request.body;
            // For now, return method not implemented
            // This would need to be implemented in the service
            return reply.status(501).send({
                success: false,
                message: 'Funcionalidade em desenvolvimento'
            });
        }
        catch (error) {
            this.budgetLogger.error('Expense update failed', {
                expenseId: request.params.id,
                userId: request.user?.id,
                error: error.message,
                operation: 'UPDATE_EXPENSE'
            });
            throw error;
        }
    }
    // Delete expense
    async deleteExpense(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            // For now, return method not implemented
            // This would need to be implemented in the service
            return reply.status(501).send({
                success: false,
                message: 'Funcionalidade em desenvolvimento'
            });
        }
        catch (error) {
            this.budgetLogger.error('Expense deletion failed', {
                expenseId: request.params.id,
                userId: request.user?.id,
                error: error.message,
                operation: 'DELETE_EXPENSE'
            });
            throw error;
        }
    }
    // Get budget analytics
    async getBudgetAnalytics(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            this.budgetLogger.info('Generating budget analytics', {
                projectId,
                userId: request.user.id,
                operation: 'GET_BUDGET_ANALYTICS'
            });
            const analytics = await budget_1.budgetService.getBudgetAnalytics(projectId, request.user.id);
            reply.status(200).send({
                success: true,
                data: analytics,
                message: 'Análise de orçamento gerada com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Get budget analytics failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_BUDGET_ANALYTICS'
            });
            throw error;
        }
    }
    // Generate budget report
    async generateBudgetReport(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const reportRequest = request.body;
            this.budgetLogger.info('Generating budget report', {
                projectId: reportRequest.projectId,
                userId: request.user.id,
                format: reportRequest.format,
                includeProjections: reportRequest.includeProjections,
                operation: 'GENERATE_BUDGET_REPORT'
            });
            const report = await budget_1.budgetService.generateBudgetReport(request.user.id, reportRequest);
            this.budgetLogger.info('Budget report generated successfully', {
                projectId: reportRequest.projectId,
                userId: request.user.id,
                reportGeneratedAt: report.generatedAt,
                operation: 'GENERATE_BUDGET_REPORT'
            });
            reply.status(200).send({
                success: true,
                data: report,
                message: 'Relatório de orçamento gerado com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Budget report generation failed', {
                projectId: request.body?.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GENERATE_BUDGET_REPORT'
            });
            throw error;
        }
    }
    // Get project expenses (simplified endpoint)
    async getProjectExpenses(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            const queryParams = {
                ...request.query,
                projectId
            };
            const result = await budget_1.budgetService.getExpenses(request.user.id, queryParams);
            reply.status(200).send({
                success: true,
                data: result.expenses,
                pagination: result.pagination,
                message: 'Gastos do projeto obtidos com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Get project expenses failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_PROJECT_EXPENSES'
            });
            throw error;
        }
    }
    // Quick expense creation from receipt OCR
    async createExpenseFromReceipt(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId, receiptUrl, supplierName, totalAmount, expenseDate, description, categoryId } = request.body;
            // Create expense from receipt data
            const expenseData = {
                projectId,
                categoryId,
                description: description || `Compra - ${supplierName || 'Fornecedor'}`,
                amount: totalAmount,
                expenseDate,
                expenseType: 'material',
                paymentMethod: 'card', // Default to card, user can update later
                supplier: supplierName,
                receiptUrl,
                tags: ['receipt', 'auto-created']
            };
            this.budgetLogger.info('Creating expense from receipt', {
                projectId,
                amount: totalAmount,
                supplier: supplierName,
                userId: request.user.id,
                operation: 'CREATE_EXPENSE_FROM_RECEIPT'
            });
            const expense = await budget_1.budgetService.createExpense(request.user.id, expenseData);
            reply.status(201).send({
                success: true,
                data: expense,
                message: 'Gasto criado automaticamente da nota fiscal'
            });
        }
        catch (error) {
            this.budgetLogger.error('Create expense from receipt failed', {
                projectId: request.body?.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'CREATE_EXPENSE_FROM_RECEIPT'
            });
            throw error;
        }
    }
    // Get budget dashboard data
    async getBudgetDashboard(request, reply) {
        try {
            if (!request.user?.id) {
                return reply.status(401).send({
                    success: false,
                    message: 'Usuário não autenticado'
                });
            }
            const { projectId } = request.params;
            // Get budget and analytics data
            const [budget, analytics] = await Promise.all([
                budget_1.budgetService.getBudgetByProject(projectId, request.user.id),
                budget_1.budgetService.getBudgetAnalytics(projectId, request.user.id)
            ]);
            if (!budget) {
                return reply.status(404).send({
                    success: false,
                    message: 'Orçamento não encontrado'
                });
            }
            const dashboardData = {
                budget,
                analytics: {
                    budgetHealth: analytics.budgetHealth,
                    percentageUsed: analytics.percentageUsed,
                    projectedOverrun: analytics.projections.estimatedOverrun,
                    burnRate: analytics.projections.burnRate,
                    categoryBreakdown: analytics.categoryBreakdown.slice(0, 5), // Top 5 categories
                    recentExpenses: analytics.topExpenses.slice(0, 5), // Top 5 expenses
                    monthlyTrends: analytics.monthlyTrends.slice(-6) // Last 6 months
                }
            };
            reply.status(200).send({
                success: true,
                data: dashboardData,
                message: 'Dashboard de orçamento obtido com sucesso'
            });
        }
        catch (error) {
            this.budgetLogger.error('Get budget dashboard failed', {
                projectId: request.params.projectId,
                userId: request.user?.id,
                error: error.message,
                operation: 'GET_BUDGET_DASHBOARD'
            });
            throw error;
        }
    }
    // Health check for budget service
    async healthCheck(request, reply) {
        try {
            // Basic health check - could be expanded to check database connectivity
            reply.status(200).send({
                success: true,
                data: {
                    service: 'budget',
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    features: {
                        budgetTracking: true,
                        expenseManagement: true,
                        analytics: true,
                        reports: true,
                        alerts: true
                    }
                },
                message: 'Serviço de orçamento funcionando'
            });
        }
        catch (error) {
            reply.status(503).send({
                success: false,
                data: {
                    service: 'budget',
                    status: 'unhealthy',
                    timestamp: new Date().toISOString(),
                    error: error.message
                },
                message: 'Serviço de orçamento indisponível'
            });
        }
    }
}
exports.BudgetController = BudgetController;
exports.default = new BudgetController();
//# sourceMappingURL=budget.js.map