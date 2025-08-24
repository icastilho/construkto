"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.budgetService = exports.BudgetService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const budget_1 = require("../types/budget");
class BudgetService {
    constructor() {
        this.budgetLogger = logger_1.logger.child({ module: 'budget-service' });
    }
    // Create budget for project
    async createBudget(userId, request) {
        try {
            return await database_1.database.transaction(async (client) => {
                // Check if budget already exists for project
                const existingBudget = await client.query('SELECT id FROM budgets WHERE project_id = $1', [request.projectId]);
                if (existingBudget.rows.length > 0) {
                    throw new Error('Orçamento já existe para este projeto');
                }
                // Verify project ownership
                const project = await client.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [request.projectId, userId]);
                if (project.rows.length === 0) {
                    throw new Error('Projeto não encontrado');
                }
                // Create budget
                const budgetQuery = `
          INSERT INTO budgets (
            id, project_id, total_budget, spent_amount, remaining_amount, 
            budget_percentage_used, currency, created_at, updated_at
          ) VALUES (
            gen_random_uuid(), $1, $2, 0, $2, 0, 'BRL', NOW(), NOW()
          ) RETURNING *
        `;
                const budgetResult = await client.query(budgetQuery, [
                    request.projectId,
                    request.totalBudget
                ]);
                const budget = budgetResult.rows[0];
                // Create default categories if not provided
                const categories = request.categories || budget_1.DEFAULT_BUDGET_CATEGORIES.map(cat => ({
                    name: cat.name,
                    budgetedAmount: Math.round(request.totalBudget * cat.percentage / 100),
                    categoryType: cat.categoryType,
                    description: cat.description
                }));
                // Create budget categories
                for (const category of categories) {
                    await client.query(`
            INSERT INTO budget_categories (
              id, project_id, name, description, budgeted_amount, spent_amount,
              remaining_amount, percentage_used, category_type, is_active,
              created_at, updated_at
            ) VALUES (
              gen_random_uuid(), $1, $2, $3, $4, 0, $4, 0, $5, true, NOW(), NOW()
            )
          `, [
                        request.projectId,
                        category.name,
                        category.description || null,
                        category.budgetedAmount,
                        category.categoryType
                    ]);
                }
                this.budgetLogger.info('Budget created successfully', {
                    budgetId: budget.id,
                    projectId: request.projectId,
                    totalBudget: request.totalBudget,
                    categoriesCount: categories.length,
                    userId,
                    operation: 'CREATE_BUDGET'
                });
                return this.mapDatabaseRowToBudget(budget);
            });
        }
        catch (error) {
            this.budgetLogger.error('Failed to create budget', {
                projectId: request.projectId,
                userId,
                error: error.message,
                operation: 'CREATE_BUDGET'
            });
            throw error;
        }
    }
    // Get budget by project ID
    async getBudgetByProject(projectId, userId) {
        try {
            const query = `
        SELECT b.*, p.name as project_name
        FROM budgets b
        JOIN projects p ON b.project_id = p.id
        WHERE b.project_id = $1 AND p.user_id = $2
      `;
            const result = await database_1.database.query(query, [projectId, userId]);
            if (result.rows.length === 0) {
                return null;
            }
            return this.mapDatabaseRowToBudget(result.rows[0]);
        }
        catch (error) {
            this.budgetLogger.error('Failed to get budget', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_BUDGET'
            });
            throw error;
        }
    }
    // Update budget
    async updateBudget(projectId, userId, request) {
        try {
            return await database_1.database.transaction(async (client) => {
                // Verify ownership
                const project = await client.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
                if (project.rows.length === 0) {
                    throw new Error('Projeto não encontrado');
                }
                // Update budget if total changed
                if (request.totalBudget !== undefined) {
                    await client.query(`
            UPDATE budgets 
            SET total_budget = $1, 
                remaining_amount = $1 - spent_amount,
                budget_percentage_used = CASE 
                  WHEN $1 > 0 THEN (spent_amount / $1) * 100 
                  ELSE 0 
                END,
                updated_at = NOW()
            WHERE project_id = $2
          `, [request.totalBudget, projectId]);
                }
                // Update categories if provided
                if (request.categories) {
                    for (const category of request.categories) {
                        if (category.id) {
                            // Update existing category
                            await client.query(`
                UPDATE budget_categories
                SET name = $1, budgeted_amount = $2, category_type = $3,
                    description = $4, is_active = $5,
                    remaining_amount = $2 - spent_amount,
                    percentage_used = CASE 
                      WHEN $2 > 0 THEN (spent_amount / $2) * 100 
                      ELSE 0 
                    END,
                    updated_at = NOW()
                WHERE id = $6 AND project_id = $7
              `, [
                                category.name,
                                category.budgetedAmount,
                                category.categoryType,
                                category.description || null,
                                category.isActive !== false,
                                category.id,
                                projectId
                            ]);
                        }
                        else {
                            // Create new category
                            await client.query(`
                INSERT INTO budget_categories (
                  id, project_id, name, description, budgeted_amount, spent_amount,
                  remaining_amount, percentage_used, category_type, is_active,
                  created_at, updated_at
                ) VALUES (
                  gen_random_uuid(), $1, $2, $3, $4, 0, $4, 0, $5, true, NOW(), NOW()
                )
              `, [
                                projectId,
                                category.name,
                                category.description || null,
                                category.budgetedAmount,
                                category.categoryType
                            ]);
                        }
                    }
                }
                // Get updated budget
                const budgetResult = await client.query('SELECT * FROM budgets WHERE project_id = $1', [projectId]);
                this.budgetLogger.info('Budget updated successfully', {
                    projectId,
                    userId,
                    totalBudget: request.totalBudget,
                    categoriesUpdated: request.categories?.length || 0,
                    operation: 'UPDATE_BUDGET'
                });
                return this.mapDatabaseRowToBudget(budgetResult.rows[0]);
            });
        }
        catch (error) {
            this.budgetLogger.error('Failed to update budget', {
                projectId,
                userId,
                error: error.message,
                operation: 'UPDATE_BUDGET'
            });
            throw error;
        }
    }
    // Create expense
    async createExpense(userId, request) {
        try {
            return await database_1.database.transaction(async (client) => {
                // Verify project ownership
                const project = await client.query('SELECT id FROM projects WHERE id = $1 AND user_id = $2', [request.projectId, userId]);
                if (project.rows.length === 0) {
                    throw new Error('Projeto não encontrado');
                }
                // Create expense
                const expenseQuery = `
          INSERT INTO expenses (
            id, project_id, category_id, material_id, phase_id, description,
            amount, expense_date, expense_type, payment_method, supplier,
            receipt_url, invoice_number, tags, notes, is_verified,
            user_id, created_at, updated_at
          ) VALUES (
            gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, false, $15, NOW(), NOW()
          ) RETURNING *
        `;
                const expenseResult = await client.query(expenseQuery, [
                    request.projectId,
                    request.categoryId || null,
                    request.materialId || null,
                    request.phaseId || null,
                    request.description,
                    request.amount,
                    request.expenseDate,
                    request.expenseType,
                    request.paymentMethod,
                    request.supplier || null,
                    request.receiptUrl || null,
                    request.invoiceNumber || null,
                    request.tags || null,
                    request.notes || null,
                    userId
                ]);
                const expense = expenseResult.rows[0];
                // Update budget and category spent amounts
                await this.updateSpentAmounts(client, request.projectId, request.categoryId);
                // Check for budget alerts
                await this.checkBudgetAlerts(client, request.projectId, request.amount);
                this.budgetLogger.info('Expense created successfully', {
                    expenseId: expense.id,
                    projectId: request.projectId,
                    amount: request.amount,
                    expenseType: request.expenseType,
                    userId,
                    operation: 'CREATE_EXPENSE'
                });
                return this.mapDatabaseRowToExpense(expense);
            });
        }
        catch (error) {
            this.budgetLogger.error('Failed to create expense', {
                projectId: request.projectId,
                amount: request.amount,
                userId,
                error: error.message,
                operation: 'CREATE_EXPENSE'
            });
            throw error;
        }
    }
    // Get expenses with filtering
    async getExpenses(userId, params) {
        try {
            const limit = Math.min(params.limit || 50, 100);
            const offset = params.offset || 0;
            // Build query conditions
            const conditions = ['p.user_id = $1'];
            const values = [userId];
            let paramCount = 1;
            if (params.projectId) {
                paramCount++;
                conditions.push(`e.project_id = $${paramCount}`);
                values.push(params.projectId);
            }
            if (params.categoryId) {
                paramCount++;
                conditions.push(`e.category_id = $${paramCount}`);
                values.push(params.categoryId);
            }
            if (params.expenseType) {
                paramCount++;
                conditions.push(`e.expense_type = $${paramCount}`);
                values.push(params.expenseType);
            }
            if (params.startDate) {
                paramCount++;
                conditions.push(`e.expense_date >= $${paramCount}`);
                values.push(params.startDate);
            }
            if (params.endDate) {
                paramCount++;
                conditions.push(`e.expense_date <= $${paramCount}`);
                values.push(params.endDate);
            }
            if (params.minAmount !== undefined) {
                paramCount++;
                conditions.push(`e.amount >= $${paramCount}`);
                values.push(params.minAmount);
            }
            if (params.maxAmount !== undefined) {
                paramCount++;
                conditions.push(`e.amount <= $${paramCount}`);
                values.push(params.maxAmount);
            }
            if (params.isVerified !== undefined) {
                paramCount++;
                conditions.push(`e.is_verified = $${paramCount}`);
                values.push(params.isVerified);
            }
            const whereClause = conditions.join(' AND ');
            const sortBy = params.sortBy || 'expense_date';
            const sortOrder = params.sortOrder || 'desc';
            // Count query
            const countQuery = `
        SELECT COUNT(*) as total
        FROM expenses e
        JOIN projects p ON e.project_id = p.id
        WHERE ${whereClause}
      `;
            // Data query
            const dataQuery = `
        SELECT 
          e.*,
          p.name as project_name,
          bc.name as category_name,
          m.name as material_name,
          ph.name as phase_name
        FROM expenses e
        JOIN projects p ON e.project_id = p.id
        LEFT JOIN budget_categories bc ON e.category_id = bc.id
        LEFT JOIN materials m ON e.material_id = m.id
        LEFT JOIN phases ph ON e.phase_id = ph.id
        WHERE ${whereClause}
        ORDER BY e.${sortBy} ${sortOrder}
        LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
      `;
            values.push(limit, offset);
            const [countResult, dataResult] = await Promise.all([
                database_1.database.query(countQuery, values.slice(0, -2)),
                database_1.database.query(dataQuery, values)
            ]);
            const total = parseInt(countResult.rows[0].total);
            const expenses = dataResult.rows.map(row => this.mapDatabaseRowToExpense(row));
            return {
                expenses,
                pagination: {
                    total,
                    limit,
                    offset,
                    hasMore: offset + limit < total
                }
            };
        }
        catch (error) {
            this.budgetLogger.error('Failed to get expenses', {
                userId,
                params,
                error: error.message,
                operation: 'GET_EXPENSES'
            });
            throw error;
        }
    }
    // Get budget analytics
    async getBudgetAnalytics(projectId, userId) {
        try {
            // Verify project ownership
            const project = await database_1.database.query('SELECT id, name, start_date FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (project.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const projectData = project.rows[0];
            // Get budget data
            const budgetData = await database_1.database.query('SELECT * FROM budgets WHERE project_id = $1', [projectId]);
            if (budgetData.rows.length === 0) {
                throw new Error('Orçamento não encontrado');
            }
            const budget = budgetData.rows[0];
            // Get category breakdown
            const categoryBreakdown = await database_1.database.query(`
        SELECT 
          id as category_id,
          name as category_name,
          budgeted_amount as budgeted,
          spent_amount as spent,
          remaining_amount as remaining,
          percentage_used as percentage
        FROM budget_categories
        WHERE project_id = $1 AND is_active = true
        ORDER BY budgeted_amount DESC
      `, [projectId]);
            // Get phase spending
            const phaseSpending = await database_1.database.query(`
        SELECT 
          ph.id as phase_id,
          ph.name as phase_name,
          COALESCE(SUM(e.amount), 0) as spent,
          0 as budgeted,
          0 as remaining,
          0 as percentage
        FROM phases ph
        LEFT JOIN expenses e ON ph.id = e.phase_id
        WHERE ph.project_id = $1
        GROUP BY ph.id, ph.name
        ORDER BY ph.phase_order
      `, [projectId]);
            // Get monthly trends
            const monthlyTrends = await database_1.database.query(`
        SELECT 
          EXTRACT(MONTH FROM expense_date) as month,
          EXTRACT(YEAR FROM expense_date) as year,
          SUM(amount) as spent,
          COUNT(*) as expense_count,
          0 as budgeted
        FROM expenses
        WHERE project_id = $1
        GROUP BY EXTRACT(MONTH FROM expense_date), EXTRACT(YEAR FROM expense_date)
        ORDER BY year, month
      `, [projectId]);
            // Get top expenses
            const topExpenses = await database_1.database.query(`
        SELECT 
          id as expense_id,
          description,
          amount,
          expense_date,
          expense_type as category
        FROM expenses
        WHERE project_id = $1
        ORDER BY amount DESC
        LIMIT 10
      `, [projectId]);
            // Get spending by type
            const spendingByType = await database_1.database.query(`
        SELECT 
          expense_type,
          SUM(amount) as amount,
          COUNT(*) as count,
          (SUM(amount) / NULLIF($2, 0)) * 100 as percentage
        FROM expenses
        WHERE project_id = $1
        GROUP BY expense_type
        ORDER BY amount DESC
      `, [projectId, budget.spent_amount || 1]);
            // Calculate projections
            const projectStartDate = new Date(projectData.start_date);
            const now = new Date();
            const daysElapsed = Math.max(1, Math.ceil((now.getTime() - projectStartDate.getTime()) / (1000 * 60 * 60 * 24)));
            const burnRate = budget.spent_amount / daysElapsed;
            const estimatedTotal = budget.total_budget > 0 && burnRate > 0
                ? budget.spent_amount + (burnRate * 30) // 30 days projection
                : budget.total_budget;
            const analytics = {
                projectId,
                totalBudget: budget.total_budget,
                totalSpent: budget.spent_amount,
                totalRemaining: budget.remaining_amount,
                percentageUsed: budget.budget_percentage_used,
                averageDailySpend: burnRate,
                projectedCompletion: new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)),
                isOverBudget: budget.spent_amount > budget.total_budget,
                budgetHealth: this.calculateBudgetHealth(budget.budget_percentage_used),
                categoryBreakdown: categoryBreakdown.rows,
                phaseSpending: phaseSpending.rows,
                monthlyTrends: monthlyTrends.rows.map(row => ({
                    month: `${row.year}-${String(row.month).padStart(2, '0')}`,
                    year: row.year,
                    budgeted: 0,
                    spent: row.spent,
                    expenseCount: row.expense_count
                })),
                topExpenses: topExpenses.rows,
                spendingByType: spendingByType.rows,
                projections: {
                    estimatedTotal,
                    estimatedOverrun: Math.max(0, estimatedTotal - budget.total_budget),
                    estimatedCompletion: new Date(now.getTime() + (60 * 24 * 60 * 60 * 1000)), // 60 days estimate
                    burnRate,
                    daysRemaining: Math.max(0, Math.ceil((budget.total_budget - budget.spent_amount) / Math.max(burnRate, 1)))
                }
            };
            this.budgetLogger.info('Budget analytics generated', {
                projectId,
                userId,
                totalBudget: budget.total_budget,
                totalSpent: budget.spent_amount,
                budgetHealth: analytics.budgetHealth,
                operation: 'GET_BUDGET_ANALYTICS'
            });
            return analytics;
        }
        catch (error) {
            this.budgetLogger.error('Failed to get budget analytics', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_BUDGET_ANALYTICS'
            });
            throw error;
        }
    }
    // Generate budget report
    async generateBudgetReport(userId, request) {
        try {
            // Get project data
            const project = await database_1.database.query('SELECT id, name FROM projects WHERE id = $1 AND user_id = $2', [request.projectId, userId]);
            if (project.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const projectData = project.rows[0];
            // Get analytics data
            const analytics = await this.getBudgetAnalytics(request.projectId, userId);
            // Get alerts if requested
            let alerts = [];
            if (request.includeAlerts) {
                const alertsResult = await database_1.database.query('SELECT * FROM budget_alerts WHERE project_id = $1 ORDER BY created_at DESC LIMIT 10', [request.projectId]);
                alerts = alertsResult.rows.map(row => this.mapDatabaseRowToBudgetAlert(row));
            }
            const report = {
                projectId: request.projectId,
                projectName: projectData.name,
                reportPeriod: {
                    startDate: request.startDate ? new Date(request.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    endDate: request.endDate ? new Date(request.endDate) : new Date()
                },
                summary: {
                    totalBudget: analytics.totalBudget,
                    totalSpent: analytics.totalSpent,
                    remainingBudget: analytics.totalRemaining,
                    percentageUsed: analytics.percentageUsed,
                    budgetHealth: analytics.budgetHealth,
                    projectedOverrun: analytics.projections.estimatedOverrun
                },
                trends: analytics.monthlyTrends.map(trend => ({
                    period: trend.month,
                    spent: trend.spent,
                    cumulative: trend.spent // This would need cumulative calculation
                })),
                recommendations: this.generateRecommendations(analytics),
                generatedAt: new Date()
            };
            if (request.includeCategoryBreakdown) {
                report.categories = analytics.categoryBreakdown.map(cat => ({
                    name: cat.categoryName,
                    budgeted: cat.budgeted,
                    spent: cat.spent,
                    variance: cat.spent - cat.budgeted,
                    variancePercentage: cat.budgeted > 0 ? ((cat.spent - cat.budgeted) / cat.budgeted) * 100 : 0
                }));
            }
            if (request.includePhaseAnalysis) {
                report.phases = analytics.phaseSpending.map(phase => ({
                    name: phase.phaseName,
                    budgeted: phase.budgeted,
                    spent: phase.spent,
                    variance: phase.spent - phase.budgeted,
                    progress: 0 // This would need phase progress calculation
                }));
            }
            if (request.includeAlerts) {
                report.alerts = alerts;
            }
            this.budgetLogger.info('Budget report generated', {
                projectId: request.projectId,
                userId,
                format: request.format,
                includedSections: {
                    categories: !!request.includeCategoryBreakdown,
                    phases: !!request.includePhaseAnalysis,
                    alerts: !!request.includeAlerts
                },
                operation: 'GENERATE_BUDGET_REPORT'
            });
            return report;
        }
        catch (error) {
            this.budgetLogger.error('Failed to generate budget report', {
                projectId: request.projectId,
                userId,
                error: error.message,
                operation: 'GENERATE_BUDGET_REPORT'
            });
            throw error;
        }
    }
    // Private helper methods
    async updateSpentAmounts(client, projectId, categoryId) {
        // Update project budget spent amount
        await client.query(`
      UPDATE budgets 
      SET spent_amount = (
        SELECT COALESCE(SUM(amount), 0) 
        FROM expenses 
        WHERE project_id = $1
      ),
      remaining_amount = total_budget - (
        SELECT COALESCE(SUM(amount), 0) 
        FROM expenses 
        WHERE project_id = $1
      ),
      budget_percentage_used = CASE 
        WHEN total_budget > 0 THEN ((
          SELECT COALESCE(SUM(amount), 0) 
          FROM expenses 
          WHERE project_id = $1
        ) / total_budget) * 100 
        ELSE 0 
      END,
      updated_at = NOW()
      WHERE project_id = $1
    `, [projectId]);
        // Update category spent amount if category specified
        if (categoryId) {
            await client.query(`
        UPDATE budget_categories
        SET spent_amount = (
          SELECT COALESCE(SUM(amount), 0) 
          FROM expenses 
          WHERE category_id = $1
        ),
        remaining_amount = budgeted_amount - (
          SELECT COALESCE(SUM(amount), 0) 
          FROM expenses 
          WHERE category_id = $1
        ),
        percentage_used = CASE 
          WHEN budgeted_amount > 0 THEN ((
            SELECT COALESCE(SUM(amount), 0) 
            FROM expenses 
            WHERE category_id = $1
          ) / budgeted_amount) * 100 
          ELSE 0 
        END,
        updated_at = NOW()
        WHERE id = $1
      `, [categoryId]);
        }
    }
    async checkBudgetAlerts(client, projectId, expenseAmount) {
        // Get current budget status
        const budgetResult = await client.query('SELECT * FROM budgets WHERE project_id = $1', [projectId]);
        if (budgetResult.rows.length === 0)
            return;
        const budget = budgetResult.rows[0];
        const percentage = budget.budget_percentage_used;
        // Check for budget threshold alerts
        let alertType = null;
        let severity = 'low';
        let title = '';
        let message = '';
        if (percentage >= 100) {
            alertType = 'budget_exceeded';
            severity = 'critical';
            title = 'Orçamento Ultrapassado';
            message = `O orçamento do projeto foi ultrapassado em ${(percentage - 100).toFixed(1)}%`;
        }
        else if (percentage >= 90) {
            alertType = 'budget_warning';
            severity = 'high';
            title = 'Orçamento Quase Esgotado';
            message = `Apenas ${(100 - percentage).toFixed(1)}% do orçamento restante`;
        }
        else if (percentage >= 75) {
            alertType = 'budget_warning';
            severity = 'medium';
            title = 'Alerta de Orçamento';
            message = `${percentage.toFixed(1)}% do orçamento já foi utilizado`;
        }
        // Check for unusual expense (> 10% of total budget)
        if (expenseAmount > (budget.total_budget * 0.1)) {
            alertType = 'unusual_expense';
            severity = 'medium';
            title = 'Gasto Elevado Detectado';
            message = `Gasto de R$ ${expenseAmount.toFixed(2)} é superior a 10% do orçamento total`;
        }
        // Create alert if needed
        if (alertType) {
            await client.query(`
        INSERT INTO budget_alerts (
          id, project_id, alert_type, severity, title, message,
          percentage, amount, threshold, is_read, created_at
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, false, NOW()
        )
      `, [
                projectId,
                alertType,
                severity,
                title,
                message,
                percentage,
                expenseAmount,
                alertType === 'budget_warning' ? 75 : 100
            ]);
        }
    }
    calculateBudgetHealth(percentageUsed) {
        if (percentageUsed >= 100)
            return 'critical';
        if (percentageUsed >= 85)
            return 'warning';
        if (percentageUsed >= 70)
            return 'good';
        return 'excellent';
    }
    generateRecommendations(analytics) {
        const recommendations = [];
        if (analytics.isOverBudget) {
            recommendations.push('Orçamento ultrapassado - revise gastos urgentemente');
            recommendations.push('Considere renegociar preços com fornecedores');
        }
        if (analytics.budgetHealth === 'warning') {
            recommendations.push('Monitore gastos mais de perto');
            recommendations.push('Avalie se é necessário ajustar o orçamento');
        }
        if (analytics.projections.burnRate > 0) {
            recommendations.push(`Taxa de gasto atual: R$ ${analytics.projections.burnRate.toFixed(2)}/dia`);
        }
        // Category-specific recommendations
        const overBudgetCategories = analytics.categoryBreakdown.filter(cat => cat.percentage > 100);
        if (overBudgetCategories.length > 0) {
            recommendations.push(`Categorias com orçamento ultrapassado: ${overBudgetCategories.map(c => c.categoryName).join(', ')}`);
        }
        return recommendations;
    }
    mapDatabaseRowToBudget(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            totalBudget: parseFloat(row.total_budget),
            spentAmount: parseFloat(row.spent_amount),
            remainingAmount: parseFloat(row.remaining_amount),
            budgetPercentageUsed: parseFloat(row.budget_percentage_used),
            currency: row.currency,
            lastUpdated: row.updated_at,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
    mapDatabaseRowToExpense(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            categoryId: row.category_id,
            materialId: row.material_id,
            phaseId: row.phase_id,
            description: row.description,
            amount: parseFloat(row.amount),
            expenseDate: row.expense_date,
            expenseType: row.expense_type,
            paymentMethod: row.payment_method,
            supplier: row.supplier,
            receiptUrl: row.receipt_url,
            invoiceNumber: row.invoice_number,
            tags: row.tags,
            notes: row.notes,
            isVerified: row.is_verified,
            verifiedAt: row.verified_at,
            userId: row.user_id,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
    mapDatabaseRowToBudgetAlert(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            categoryId: row.category_id,
            alertType: row.alert_type,
            severity: row.severity,
            title: row.title,
            message: row.message,
            percentage: row.percentage,
            amount: row.amount ? parseFloat(row.amount) : undefined,
            threshold: row.threshold,
            isRead: row.is_read,
            readAt: row.read_at,
            createdAt: row.created_at
        };
    }
}
exports.BudgetService = BudgetService;
exports.budgetService = new BudgetService();
//# sourceMappingURL=budget.js.map