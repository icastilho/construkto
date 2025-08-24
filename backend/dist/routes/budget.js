"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.budgetRoutes = budgetRoutes;
const budget_1 = __importDefault(require("../controllers/budget"));
const auth_1 = require("../middleware/auth");
async function budgetRoutes(fastify) {
    // Apply authentication middleware to all routes
    fastify.addHook('preHandler', auth_1.authenticate);
    // Budget management endpoints
    fastify.post('/budgets', budget_1.default.createBudget.bind(budget_1.default));
    fastify.get('/budgets/projects/:projectId', budget_1.default.getBudget.bind(budget_1.default));
    fastify.put('/budgets/projects/:projectId', budget_1.default.updateBudget.bind(budget_1.default));
    // Expense management endpoints
    fastify.post('/expenses', budget_1.default.createExpense.bind(budget_1.default));
    fastify.get('/expenses', budget_1.default.getExpenses.bind(budget_1.default));
    fastify.put('/expenses/:id', budget_1.default.updateExpense.bind(budget_1.default));
    fastify.delete('/expenses/:id', budget_1.default.deleteExpense.bind(budget_1.default));
    // Project-specific expense endpoints
    fastify.get('/projects/:projectId/expenses', budget_1.default.getProjectExpenses.bind(budget_1.default));
    // Receipt integration
    fastify.post('/expenses/from-receipt', budget_1.default.createExpenseFromReceipt.bind(budget_1.default));
    // Analytics and reporting
    fastify.get('/analytics/projects/:projectId', budget_1.default.getBudgetAnalytics.bind(budget_1.default));
    fastify.post('/reports/budget', budget_1.default.generateBudgetReport.bind(budget_1.default));
    // Dashboard
    fastify.get('/dashboard/projects/:projectId', budget_1.default.getBudgetDashboard.bind(budget_1.default));
    // Health check
    fastify.get('/health', { preHandler: [] }, budget_1.default.healthCheck.bind(budget_1.default));
}
//# sourceMappingURL=budget.js.map