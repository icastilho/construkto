import { FastifyInstance } from 'fastify';
import budgetController from '../controllers/budget';
import { authenticate } from '../middleware/auth';

export async function budgetRoutes(fastify: FastifyInstance) {
  // Apply authentication middleware to all routes
  fastify.addHook('preHandler', authenticate);

  // Budget management endpoints
  fastify.post('/budgets', budgetController.createBudget.bind(budgetController));
  fastify.get('/budgets/projects/:projectId', budgetController.getBudget.bind(budgetController));
  fastify.put('/budgets/projects/:projectId', budgetController.updateBudget.bind(budgetController));

  // Expense management endpoints
  fastify.post('/expenses', budgetController.createExpense.bind(budgetController));
  fastify.get('/expenses', budgetController.getExpenses.bind(budgetController));
  fastify.put('/expenses/:id', budgetController.updateExpense.bind(budgetController));
  fastify.delete('/expenses/:id', budgetController.deleteExpense.bind(budgetController));

  // Project-specific expense endpoints
  fastify.get('/projects/:projectId/expenses', budgetController.getProjectExpenses.bind(budgetController));

  // Receipt integration
  fastify.post('/expenses/from-receipt', budgetController.createExpenseFromReceipt.bind(budgetController));

  // Analytics and reporting
  fastify.get('/analytics/projects/:projectId', budgetController.getBudgetAnalytics.bind(budgetController));
  fastify.post('/reports/budget', budgetController.generateBudgetReport.bind(budgetController));

  // Dashboard
  fastify.get('/dashboard/projects/:projectId', budgetController.getBudgetDashboard.bind(budgetController));

  // Health check
  fastify.get('/health', { preHandler: [] }, budgetController.healthCheck.bind(budgetController));
}