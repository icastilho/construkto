"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportService = exports.ReportService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const progress_1 = require("./progress");
const budget_1 = require("./budget");
class ReportService {
    constructor() {
        this.reportLogger = logger_1.logger.child({ module: 'report-service' });
    }
    // Generate weekly report
    async generateWeeklyReport(request, userId) {
        try {
            const { projectId, weekStart, weekEnd } = request;
            // Verify project ownership
            const project = await database_1.database.query('SELECT id, name, start_date, total_budget FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (project.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const projectData = project.rows[0];
            this.reportLogger.info('Generating weekly report', {
                projectId,
                projectName: projectData.name,
                weekStart,
                weekEnd,
                userId,
                operation: 'GENERATE_WEEKLY_REPORT'
            });
            // Get progress analytics and timeline
            const [progressAnalytics, progressTimeline] = await Promise.all([
                progress_1.progressService.getProgressAnalytics(projectId, userId),
                progress_1.progressService.getProgressTimeline(projectId, userId)
            ]);
            // Get budget analytics
            const budgetAnalytics = await budget_1.budgetService.getBudgetAnalytics(projectId, userId);
            // Calculate weekly metrics
            const weeklyMetrics = await this.calculateWeeklyMetrics(projectId, new Date(weekStart), new Date(weekEnd));
            // Get phase progress for the week
            const phases = await this.getPhaseProgressForWeek(projectId, new Date(weekStart), new Date(weekEnd));
            // Get weekly expenses
            const weeklyExpenses = await this.getWeeklyExpenses(projectId, new Date(weekStart), new Date(weekEnd));
            // Get featured photos from the week
            const featuredPhotos = await this.getFeaturedPhotos(projectId, new Date(weekStart), new Date(weekEnd), userId);
            // Generate highlights and recommendations
            const highlights = await this.generateHighlights(projectId, progressAnalytics, weeklyMetrics);
            const recommendations = await this.generateRecommendations(progressAnalytics, budgetAnalytics, progressTimeline);
            // Create the weekly report
            const weekNumber = this.getWeekNumber(new Date(weekStart));
            const weeklyReport = {
                id: '', // Will be set when saved
                projectId,
                projectName: projectData.name,
                reportWeek: `${new Date(weekStart).getFullYear()}-${weekNumber.toString().padStart(2, '0')}`,
                startDate: new Date(weekStart),
                endDate: new Date(weekEnd),
                generatedAt: new Date(),
                summary: {
                    overallProgress: progressAnalytics.overallProgress,
                    weeklyProgress: weeklyMetrics.progressDelta,
                    phasesCompleted: progressAnalytics.completedPhases,
                    totalPhases: progressAnalytics.totalPhases,
                    photosThisWeek: weeklyMetrics.photosCount,
                    totalPhotos: progressAnalytics.totalPhotos,
                    expensesThisWeek: weeklyExpenses.totalAmount,
                    totalExpenses: budgetAnalytics.totalSpent,
                    budgetUsed: budgetAnalytics.percentageUsed,
                    budgetRemaining: budgetAnalytics.totalRemaining
                },
                phases,
                budget: {
                    totalBudget: budgetAnalytics.totalBudget,
                    spentThisWeek: weeklyExpenses.totalAmount,
                    totalSpent: budgetAnalytics.totalSpent,
                    remainingBudget: budgetAnalytics.totalRemaining,
                    weeklyExpenses: weeklyExpenses.byCategory,
                    budgetAlerts: this.formatBudgetAlerts(budgetAnalytics)
                },
                highlights,
                media: {
                    featuredPhotos,
                    beforeAfterComparisons: [] // Would need photo comparison logic
                },
                schedule: {
                    isOnSchedule: progressTimeline.isOnSchedule,
                    delayDays: progressTimeline.delayDays || 0,
                    estimatedCompletion: progressTimeline.projectedCompletion,
                    upcomingMilestones: progressTimeline.milestones
                        .filter(m => !m.isCompleted)
                        .slice(0, 3)
                        .map(m => ({
                        phaseName: m.phaseName,
                        milestone: `Conclusão da ${m.phaseName}`,
                        expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Estimated
                    })),
                    criticalPath: this.identifyCriticalPath(progressTimeline)
                },
                quality: {
                    averageQualityScore: progressAnalytics.averageQualityScore,
                    qualityTrend: progressAnalytics.qualityTrend,
                    inspectionsPassed: Math.max(0, weeklyMetrics.qualityChecks - progressAnalytics.issuesReported),
                    inspectionsFailed: progressAnalytics.issuesReported,
                    safetyIncidents: 0, // Would need safety tracking
                    complianceIssues: []
                },
                conditions: {
                    workableDays: this.calculateWorkableDays(new Date(weekStart), new Date(weekEnd)),
                    totalDays: 7,
                    weatherDelays: 0, // Would need weather integration
                    averageTemperature: 25, // Default for Brazil
                    rainyDays: 0,
                    workConditionRating: 'good'
                },
                recommendations,
                stakeholderSummary: {
                    ownerMessage: this.generateOwnerMessage(progressAnalytics, budgetAnalytics),
                    contractorNotes: [],
                    supplierUpdates: [],
                    permitStatus: []
                },
                createdAt: new Date(),
                updatedAt: new Date()
            };
            // Save report to database
            const savedReport = await this.saveWeeklyReport(weeklyReport, userId);
            this.reportLogger.info('Weekly report generated successfully', {
                reportId: savedReport.id,
                projectId,
                weekStart,
                weekEnd,
                overallProgress: weeklyReport.summary.overallProgress,
                weeklyProgress: weeklyReport.summary.weeklyProgress,
                operation: 'GENERATE_WEEKLY_REPORT'
            });
            return savedReport;
        }
        catch (error) {
            this.reportLogger.error('Failed to generate weekly report', {
                projectId: request.projectId,
                weekStart: request.weekStart,
                weekEnd: request.weekEnd,
                userId,
                error: error.message,
                operation: 'GENERATE_WEEKLY_REPORT'
            });
            throw error;
        }
    }
    // Generate monthly report
    async generateMonthlyReport(request, userId) {
        try {
            const { projectId, month } = request;
            const [year, monthNum] = month.split('-').map(Number);
            const startDate = new Date(year, monthNum - 1, 1);
            const endDate = new Date(year, monthNum, 0);
            // Verify project ownership
            const project = await database_1.database.query('SELECT id, name, start_date, total_budget FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
            if (project.rows.length === 0) {
                throw new Error('Projeto não encontrado');
            }
            const projectData = project.rows[0];
            // Get weekly reports for the month
            const weeklyReports = await database_1.database.query(`
        SELECT * FROM weekly_reports 
        WHERE project_id = $1 AND user_id = $2 
          AND start_date >= $3 AND end_date <= $4
        ORDER BY start_date
      `, [projectId, userId, startDate, endDate]);
            // Calculate monthly metrics
            const monthlyReport = {
                id: '',
                projectId,
                projectName: projectData.name,
                reportMonth: month,
                startDate,
                endDate,
                generatedAt: new Date(),
                overview: {
                    monthlyProgress: 0, // Calculate from weekly reports
                    phasesCompleted: 0,
                    totalExpenses: 0,
                    budgetUtilization: 0,
                    photosCount: 0,
                    workDays: 0,
                    qualityScore: 0
                },
                weeklyBreakdown: weeklyReports.rows.map((report, index) => ({
                    weekNumber: index + 1,
                    weekStart: new Date(report.start_date),
                    weekEnd: new Date(report.end_date),
                    progressDelta: JSON.parse(report.summary)?.weeklyProgress || 0,
                    expenses: JSON.parse(report.summary)?.expensesThisWeek || 0,
                    photosCount: JSON.parse(report.summary)?.photosThisWeek || 0,
                    majorEvents: []
                })),
                financialAnalysis: {
                    budgetVariance: 0,
                    costPerSquareMeter: 0,
                    expensesByCategory: [],
                    cashFlowProjection: []
                },
                performance: {
                    schedulePerformance: 0,
                    qualityPerformance: 0,
                    budgetPerformance: 0,
                    productivityMetrics: {
                        progressPerDay: 0,
                        photosPerDay: 0,
                        expensesPerDay: 0
                    }
                },
                executiveSummary: {
                    keyAccomplishments: [],
                    majorChallenges: [],
                    riskMitigation: [],
                    nextMonthObjectives: [],
                    budgetForecast: 'Dentro do planejado',
                    scheduleOutlook: 'No prazo'
                },
                createdAt: new Date(),
                updatedAt: new Date()
            };
            // Save monthly report
            const savedReport = await this.saveMonthlyReport(monthlyReport, userId);
            this.reportLogger.info('Monthly report generated successfully', {
                reportId: savedReport.id,
                projectId,
                month,
                operation: 'GENERATE_MONTHLY_REPORT'
            });
            return savedReport;
        }
        catch (error) {
            this.reportLogger.error('Failed to generate monthly report', {
                projectId: request.projectId,
                month: request.month,
                userId,
                error: error.message,
                operation: 'GENERATE_MONTHLY_REPORT'
            });
            throw error;
        }
    }
    // Get reports with filtering
    async getReports(params, userId) {
        try {
            const limit = Math.min(params.limit || 10, 50);
            const offset = params.offset || 0;
            // Build query conditions
            const conditions = ['user_id = $1'];
            const values = [userId];
            let paramCount = 1;
            if (params.projectId) {
                paramCount++;
                conditions.push(`project_id = $${paramCount}`);
                values.push(params.projectId);
            }
            if (params.startDate) {
                paramCount++;
                conditions.push(`start_date >= $${paramCount}`);
                values.push(params.startDate);
            }
            if (params.endDate) {
                paramCount++;
                conditions.push(`end_date <= $${paramCount}`);
                values.push(params.endDate);
            }
            const whereClause = conditions.join(' AND ');
            const sortBy = params.sortBy || 'generated_at';
            const sortOrder = params.sortOrder || 'desc';
            // Query weekly reports
            let reports = [];
            if (!params.type || params.type === 'weekly') {
                const weeklyQuery = `
          SELECT * FROM weekly_reports 
          WHERE ${whereClause}
          ORDER BY ${sortBy} ${sortOrder}
          LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
        `;
                const weeklyResult = await database_1.database.query(weeklyQuery, [...values, limit, offset]);
                reports = [...reports, ...weeklyResult.rows.map(row => this.mapWeeklyReportRow(row))];
            }
            if (!params.type || params.type === 'monthly') {
                const monthlyQuery = `
          SELECT * FROM monthly_reports 
          WHERE ${whereClause}
          ORDER BY ${sortBy} ${sortOrder}
          LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
        `;
                const monthlyResult = await database_1.database.query(monthlyQuery, [...values, limit, offset]);
                reports = [...reports, ...monthlyResult.rows.map(row => this.mapMonthlyReportRow(row))];
            }
            // Get total count
            const countQuery = `
        SELECT 
          (SELECT COUNT(*) FROM weekly_reports WHERE ${whereClause}) +
          (SELECT COUNT(*) FROM monthly_reports WHERE ${whereClause}) as total
      `;
            const countResult = await database_1.database.query(countQuery, values);
            const total = parseInt(countResult.rows[0].total);
            return {
                reports: reports.slice(0, limit),
                pagination: {
                    total,
                    limit,
                    offset,
                    hasMore: offset + limit < total
                }
            };
        }
        catch (error) {
            this.reportLogger.error('Failed to get reports', {
                userId,
                params,
                error: error.message,
                operation: 'GET_REPORTS'
            });
            throw error;
        }
    }
    // Get report by ID
    async getReportById(reportId, userId) {
        try {
            // Try weekly reports first
            const weeklyResult = await database_1.database.query('SELECT * FROM weekly_reports WHERE id = $1 AND user_id = $2', [reportId, userId]);
            if (weeklyResult.rows.length > 0) {
                return this.mapWeeklyReportRow(weeklyResult.rows[0]);
            }
            // Try monthly reports
            const monthlyResult = await database_1.database.query('SELECT * FROM monthly_reports WHERE id = $1 AND user_id = $2', [reportId, userId]);
            if (monthlyResult.rows.length > 0) {
                return this.mapMonthlyReportRow(monthlyResult.rows[0]);
            }
            return null;
        }
        catch (error) {
            this.reportLogger.error('Failed to get report by ID', {
                reportId,
                userId,
                error: error.message,
                operation: 'GET_REPORT_BY_ID'
            });
            throw error;
        }
    }
    // Schedule automatic report generation
    async scheduleReport(schedule, userId) {
        try {
            const scheduleQuery = `
        INSERT INTO report_schedules (
          project_id, template_id, type, frequency, is_active,
          next_run, recipients, settings, user_id
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9
        ) RETURNING *
      `;
            const result = await database_1.database.query(scheduleQuery, [
                schedule.projectId,
                schedule.templateId,
                schedule.type,
                schedule.frequency,
                schedule.isActive,
                schedule.nextRun,
                JSON.stringify(schedule.recipients),
                JSON.stringify(schedule.settings),
                userId
            ]);
            const savedSchedule = this.mapDatabaseRowToSchedule(result.rows[0]);
            this.reportLogger.info('Report schedule created', {
                scheduleId: savedSchedule.id,
                projectId: schedule.projectId,
                type: schedule.type,
                frequency: schedule.frequency,
                userId,
                operation: 'SCHEDULE_REPORT'
            });
            return savedSchedule;
        }
        catch (error) {
            this.reportLogger.error('Failed to schedule report', {
                projectId: schedule.projectId,
                type: schedule.type,
                userId,
                error: error.message,
                operation: 'SCHEDULE_REPORT'
            });
            throw error;
        }
    }
    // Get report schedules
    async getReportSchedules(userId, projectId) {
        try {
            let query = 'SELECT * FROM report_schedules WHERE user_id = $1';
            const params = [userId];
            if (projectId) {
                query += ' AND project_id = $2';
                params.push(projectId);
            }
            query += ' ORDER BY created_at DESC';
            const result = await database_1.database.query(query, params);
            return result.rows.map(row => this.mapDatabaseRowToSchedule(row));
        }
        catch (error) {
            this.reportLogger.error('Failed to get report schedules', {
                userId,
                projectId,
                error: error.message,
                operation: 'GET_REPORT_SCHEDULES'
            });
            throw error;
        }
    }
    // Update report schedule
    async updateReportSchedule(scheduleId, updates, userId) {
        try {
            const setParts = [];
            const values = [];
            let paramCount = 0;
            Object.entries(updates).forEach(([key, value]) => {
                if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && value !== undefined) {
                    paramCount++;
                    if (key === 'recipients' || key === 'settings') {
                        setParts.push(`${key.replace(/([A-Z])/g, '_$1').toLowerCase()} = $${paramCount}`);
                        values.push(JSON.stringify(value));
                    }
                    else {
                        setParts.push(`${key.replace(/([A-Z])/g, '_$1').toLowerCase()} = $${paramCount}`);
                        values.push(value);
                    }
                }
            });
            if (setParts.length === 0) {
                throw new Error('Nenhuma atualização fornecida');
            }
            const query = `
        UPDATE report_schedules 
        SET ${setParts.join(', ')}, updated_at = NOW()
        WHERE id = $${paramCount + 1} AND user_id = $${paramCount + 2}
        RETURNING *
      `;
            const result = await database_1.database.query(query, [...values, scheduleId, userId]);
            if (result.rows.length === 0) {
                return null;
            }
            return this.mapDatabaseRowToSchedule(result.rows[0]);
        }
        catch (error) {
            this.reportLogger.error('Failed to update report schedule', {
                scheduleId,
                userId,
                error: error.message,
                operation: 'UPDATE_REPORT_SCHEDULE'
            });
            throw error;
        }
    }
    // Delete report schedule
    async deleteReportSchedule(scheduleId, userId) {
        try {
            const result = await database_1.database.query('DELETE FROM report_schedules WHERE id = $1 AND user_id = $2', [scheduleId, userId]);
            return result.rowCount > 0;
        }
        catch (error) {
            this.reportLogger.error('Failed to delete report schedule', {
                scheduleId,
                userId,
                error: error.message,
                operation: 'DELETE_REPORT_SCHEDULE'
            });
            throw error;
        }
    }
    // Execute scheduled reports
    async executeScheduledReports(userId) {
        try {
            // Get due schedules
            let queryParams = [];
            let whereClause = 'WHERE rs.is_active = true AND rs.next_run <= NOW()';
            if (userId) {
                whereClause += ' AND p.user_id = $1';
                queryParams.push(userId);
            }
            const dueSchedules = await database_1.database.query(`
        SELECT rs.*, p.user_id
        FROM report_schedules rs
        JOIN projects p ON rs.project_id = p.id
        ${whereClause}
        ORDER BY rs.next_run
      `, queryParams);
            this.reportLogger.info('Executing scheduled reports', {
                count: dueSchedules.rows.length,
                userId,
                operation: 'EXECUTE_SCHEDULED_REPORTS'
            });
            const results = [];
            for (const scheduleRow of dueSchedules.rows) {
                try {
                    const schedule = this.mapDatabaseRowToSchedule(scheduleRow);
                    let reportId;
                    if (schedule.type === 'weekly') {
                        const weekStart = this.getWeekStart(new Date());
                        const weekEnd = this.getWeekEnd(new Date());
                        const report = await this.generateWeeklyReport({
                            projectId: schedule.projectId,
                            weekStart,
                            weekEnd,
                            templateId: schedule.templateId
                        }, scheduleRow.user_id);
                        reportId = report.id;
                    }
                    // Update next run time
                    const nextRun = this.calculateNextRun(schedule.frequency);
                    await database_1.database.query('UPDATE report_schedules SET next_run = $1, last_run = NOW(), updated_at = NOW() WHERE id = $2', [nextRun, schedule.id]);
                    this.reportLogger.info('Scheduled report executed', {
                        scheduleId: schedule.id,
                        projectId: schedule.projectId,
                        type: schedule.type,
                        reportId
                    });
                    results.push({
                        scheduleId: schedule.id,
                        status: 'success',
                        reportId
                    });
                }
                catch (error) {
                    this.reportLogger.error('Failed to execute scheduled report', {
                        scheduleId: scheduleRow.id,
                        error: error.message
                    });
                    results.push({
                        scheduleId: scheduleRow.id,
                        status: 'failed'
                    });
                    // Mark schedule as failed but don't stop processing others
                    await database_1.database.query('UPDATE report_schedules SET updated_at = NOW() WHERE id = $1', [scheduleRow.id]);
                }
            }
            return results;
        }
        catch (error) {
            this.reportLogger.error('Failed to execute scheduled reports', {
                error: error.message,
                userId,
                operation: 'EXECUTE_SCHEDULED_REPORTS'
            });
            throw error;
        }
    }
    // Get report analytics
    async getReportAnalytics(projectId, userId) {
        try {
            // Get report counts
            const reportCounts = await database_1.database.query(`
        SELECT 
          (SELECT COUNT(*) FROM weekly_reports WHERE project_id = $1 AND user_id = $2) as weekly_reports,
          (SELECT COUNT(*) FROM monthly_reports WHERE project_id = $1 AND user_id = $2) as monthly_reports,
          (SELECT MAX(generated_at) FROM weekly_reports WHERE project_id = $1 AND user_id = $2) as last_weekly,
          (SELECT MAX(generated_at) FROM monthly_reports WHERE project_id = $1 AND user_id = $2) as last_monthly
      `, [projectId, userId]);
            const counts = reportCounts.rows[0];
            const totalReports = parseInt(counts.weekly_reports) + parseInt(counts.monthly_reports);
            const lastReportDate = counts.last_weekly > counts.last_monthly ? counts.last_weekly : counts.last_monthly;
            return {
                projectId,
                totalReports,
                weeklyReports: parseInt(counts.weekly_reports),
                monthlyReports: parseInt(counts.monthly_reports),
                lastReportDate: lastReportDate || new Date(),
                progressTrend: [],
                budgetTrend: [],
                qualityTrend: [],
                reportViews: 0,
                avgViewTime: 0,
                mostViewedSections: [],
                kpis: {
                    scheduleCompliance: 85,
                    budgetCompliance: 90,
                    qualityCompliance: 80,
                    reportingConsistency: 95
                }
            };
        }
        catch (error) {
            this.reportLogger.error('Failed to get report analytics', {
                projectId,
                userId,
                error: error.message,
                operation: 'GET_REPORT_ANALYTICS'
            });
            throw error;
        }
    }
    // Get report summary
    async getReportSummary(userId, projectId, days = 30) {
        try {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - days);
            let whereClause = 'WHERE user_id = $1 AND generated_at >= $2';
            const params = [userId, cutoffDate];
            if (projectId) {
                whereClause += ' AND project_id = $3';
                params.push(projectId);
            }
            const summary = await database_1.database.query(`
        SELECT 
          COUNT(*) as total_reports,
          COUNT(CASE WHEN generated_at >= NOW() - INTERVAL '7 days' THEN 1 END) as recent_reports,
          AVG(CASE 
            WHEN summary->>'overallProgress' IS NOT NULL 
            THEN (summary->>'overallProgress')::float 
            ELSE 0 
          END) as avg_progress
        FROM weekly_reports 
        ${whereClause}
      `, params);
            return {
                totalReports: parseInt(summary.rows[0].total_reports),
                recentReports: parseInt(summary.rows[0].recent_reports),
                averageProgress: parseFloat(summary.rows[0].avg_progress) || 0,
                period: `${days} dias`
            };
        }
        catch (error) {
            this.reportLogger.error('Failed to get report summary', {
                userId,
                projectId,
                days,
                error: error.message,
                operation: 'GET_REPORT_SUMMARY'
            });
            throw error;
        }
    }
    // Health check
    async healthCheck() {
        try {
            await database_1.database.query('SELECT 1');
            return {
                status: 'healthy',
                timestamp: new Date()
            };
        }
        catch (error) {
            throw new Error('Database connection failed');
        }
    }
    // Private helper methods
    async calculateWeeklyMetrics(projectId, weekStart, weekEnd) {
        // Get progress updates in the week
        const progressUpdates = await database_1.database.query(`
      SELECT 
        SUM(new_percentage - previous_percentage) as progress_delta,
        COUNT(*) as update_count,
        COUNT(CASE WHEN quality_check IS NOT NULL THEN 1 END) as quality_checks
      FROM progress_updates
      WHERE project_id = $1 AND created_at >= $2 AND created_at <= $3
    `, [projectId, weekStart, weekEnd]);
        // Get photos count
        const photosCount = await database_1.database.query(`
      SELECT COUNT(*) as photos_count
      FROM progress_photos
      WHERE project_id = $1 AND taken_at >= $2 AND taken_at <= $3
    `, [projectId, weekStart, weekEnd]);
        // Get expenses count
        const expensesCount = await database_1.database.query(`
      SELECT COUNT(*) as expenses_count
      FROM expenses
      WHERE project_id = $1 AND expense_date >= $2 AND expense_date <= $3
    `, [projectId, weekStart, weekEnd]);
        return {
            progressDelta: parseFloat(progressUpdates.rows[0]?.progress_delta) || 0,
            photosCount: parseInt(photosCount.rows[0]?.photos_count) || 0,
            expensesCount: parseInt(expensesCount.rows[0]?.expenses_count) || 0,
            qualityChecks: parseInt(progressUpdates.rows[0]?.quality_checks) || 0
        };
    }
    async getPhaseProgressForWeek(projectId, weekStart, weekEnd) {
        const phases = await database_1.database.query(`
      SELECT 
        ph.id, ph.name, ph.progress_percentage,
        ph.status, ph.phase_order,
        COALESCE(week_start.progress, ph.progress_percentage) as progress_start,
        COUNT(pp.id) as photos_count,
        COUNT(CASE WHEN pu.quality_check IS NOT NULL 
          AND (pu.quality_check->>'passed')::boolean = false THEN 1 END) as issues_count
      FROM phases ph
      LEFT JOIN (
        SELECT DISTINCT ON (phase_id) phase_id, previous_percentage as progress
        FROM progress_updates
        WHERE project_id = $1 AND created_at <= $2
        ORDER BY phase_id, created_at DESC
      ) week_start ON ph.id = week_start.phase_id
      LEFT JOIN progress_photos pp ON ph.id = pp.phase_id 
        AND pp.taken_at >= $2 AND pp.taken_at <= $3
      LEFT JOIN progress_updates pu ON ph.id = pu.phase_id 
        AND pu.created_at >= $2 AND pu.created_at <= $3
      WHERE ph.project_id = $1
      GROUP BY ph.id, ph.name, ph.progress_percentage, ph.status, 
               ph.phase_order, week_start.progress
      ORDER BY ph.phase_order
    `, [projectId, weekStart, weekEnd]);
        return phases.rows.map(phase => ({
            phaseId: phase.id,
            phaseName: phase.name,
            progressStart: phase.progress_start || 0,
            progressEnd: phase.progress_percentage || 0,
            progressDelta: (phase.progress_percentage || 0) - (phase.progress_start || 0),
            status: phase.status,
            photosCount: parseInt(phase.photos_count) || 0,
            issuesCount: parseInt(phase.issues_count) || 0,
            keyAchievements: [], // Would need to be derived from progress updates
            nextWeekGoals: [] // Would need to be configured or AI-generated
        }));
    }
    async getWeeklyExpenses(projectId, weekStart, weekEnd) {
        const expenses = await database_1.database.query(`
      SELECT 
        COALESCE(bc.name, 'Sem Categoria') as category_name,
        SUM(e.amount) as amount,
        COUNT(*) as count
      FROM expenses e
      LEFT JOIN budget_categories bc ON e.category_id = bc.id
      WHERE e.project_id = $1 
        AND e.expense_date >= $2 
        AND e.expense_date <= $3
      GROUP BY bc.name
      ORDER BY amount DESC
    `, [projectId, weekStart, weekEnd]);
        const totalAmount = expenses.rows.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
        const byCategory = expenses.rows.map(exp => ({
            categoryName: exp.category_name,
            amount: parseFloat(exp.amount),
            percentage: totalAmount > 0 ? (parseFloat(exp.amount) / totalAmount) * 100 : 0
        }));
        return { totalAmount, byCategory };
    }
    async getFeaturedPhotos(projectId, weekStart, weekEnd, userId) {
        const photos = await database_1.database.query(`
      SELECT 
        pp.id, pp.file_url, pp.description, pp.taken_at,
        ph.name as phase_name
      FROM progress_photos pp
      JOIN phases ph ON pp.phase_id = ph.id
      WHERE pp.project_id = $1 
        AND pp.taken_at >= $2 
        AND pp.taken_at <= $3
      ORDER BY pp.taken_at DESC
      LIMIT 6
    `, [projectId, weekStart, weekEnd]);
        return photos.rows.map(photo => ({
            photoId: photo.id,
            photoUrl: photo.file_url,
            phaseName: photo.phase_name,
            description: photo.description || `Progresso da ${photo.phase_name}`,
            takenAt: photo.taken_at
        }));
    }
    async generateHighlights(projectId, progressAnalytics, weeklyMetrics) {
        const highlights = {
            majorMilestones: [],
            completedTasks: [],
            qualityIssues: [],
            weatherImpacts: [],
            materialDeliveries: []
        };
        // Generate milestones based on progress
        if (weeklyMetrics.progressDelta > 15) {
            highlights.majorMilestones.push(`Progresso significativo de ${weeklyMetrics.progressDelta.toFixed(1)}% na semana`);
        }
        if (progressAnalytics.completedPhases > 0) {
            highlights.majorMilestones.push(`${progressAnalytics.completedPhases} fase(s) concluída(s)`);
        }
        // Quality issues
        if (progressAnalytics.issuesReported > 0) {
            highlights.qualityIssues.push(`${progressAnalytics.issuesReported} problema(s) de qualidade reportado(s)`);
        }
        return highlights;
    }
    async generateRecommendations(progressAnalytics, budgetAnalytics, progressTimeline) {
        const recommendations = {
            immediate: [],
            nextWeek: [],
            longerTerm: [],
            budgetOptimizations: [],
            scheduleAdjustments: []
        };
        // Budget recommendations
        if (budgetAnalytics.percentageUsed > 80) {
            recommendations.immediate.push('Monitorar gastos - orçamento próximo do limite');
            recommendations.budgetOptimizations.push('Revisar fornecedores para otimizar custos');
        }
        // Schedule recommendations
        if (!progressTimeline.isOnSchedule) {
            recommendations.immediate.push('Ajustar cronograma devido a atrasos');
            recommendations.scheduleAdjustments.push('Aumentar equipe ou horas de trabalho');
        }
        // Quality recommendations
        if (progressAnalytics.averageQualityScore < 70) {
            recommendations.nextWeek.push('Implementar inspeções mais frequentes');
        }
        return recommendations;
    }
    formatBudgetAlerts(budgetAnalytics) {
        const alerts = [];
        if (budgetAnalytics.percentageUsed > 90) {
            alerts.push({
                type: 'budget_warning',
                message: 'Orçamento próximo do limite',
                severity: 'high'
            });
        }
        return alerts;
    }
    identifyCriticalPath(progressTimeline) {
        return progressTimeline.phases
            .filter((phase) => phase.status === 'in_progress' || phase.status === 'not_started')
            .slice(0, 3)
            .map((phase) => phase.phaseName);
    }
    calculateWorkableDays(weekStart, weekEnd) {
        // Simple calculation - would need weather API integration
        const totalDays = Math.ceil((weekEnd.getTime() - weekStart.getTime()) / (1000 * 60 * 60 * 1000));
        return Math.max(0, totalDays - 1); // Assume 1 day lost to weather/other factors
    }
    generateOwnerMessage(progressAnalytics, budgetAnalytics) {
        const progress = progressAnalytics.overallProgress;
        const budgetUsed = budgetAnalytics.percentageUsed;
        if (progress >= 90) {
            return 'Obra próxima da conclusão! Parabéns pelo acompanhamento constante.';
        }
        else if (progress >= 50) {
            return 'Obra no meio do caminho com bom progresso. Continue acompanhando!';
        }
        else {
            return 'Obra em andamento. Recomendamos acompanhamento semanal do progresso.';
        }
    }
    async saveWeeklyReport(report, userId) {
        const reportQuery = `
      INSERT INTO weekly_reports (
        project_id, project_name, report_week, start_date, end_date,
        summary, phases, budget, highlights, media, schedule, quality,
        conditions, recommendations, stakeholder_summary, generated_at, user_id
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
      ) RETURNING *
    `;
        const result = await database_1.database.query(reportQuery, [
            report.projectId,
            report.projectName,
            report.reportWeek,
            report.startDate,
            report.endDate,
            JSON.stringify(report.summary),
            JSON.stringify(report.phases),
            JSON.stringify(report.budget),
            JSON.stringify(report.highlights),
            JSON.stringify(report.media),
            JSON.stringify(report.schedule),
            JSON.stringify(report.quality),
            JSON.stringify(report.conditions),
            JSON.stringify(report.recommendations),
            JSON.stringify(report.stakeholderSummary),
            report.generatedAt,
            userId
        ]);
        return {
            ...report,
            id: result.rows[0].id,
            createdAt: result.rows[0].created_at,
            updatedAt: result.rows[0].updated_at
        };
    }
    async saveMonthlyReport(report, userId) {
        const reportQuery = `
      INSERT INTO monthly_reports (
        project_id, project_name, report_month, start_date, end_date,
        overview, weekly_breakdown, financial_analysis, performance,
        executive_summary, generated_at, user_id
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
      ) RETURNING *
    `;
        const result = await database_1.database.query(reportQuery, [
            report.projectId,
            report.projectName,
            report.reportMonth,
            report.startDate,
            report.endDate,
            JSON.stringify(report.overview),
            JSON.stringify(report.weeklyBreakdown),
            JSON.stringify(report.financialAnalysis),
            JSON.stringify(report.performance),
            JSON.stringify(report.executiveSummary),
            report.generatedAt,
            userId
        ]);
        return {
            ...report,
            id: result.rows[0].id,
            createdAt: result.rows[0].created_at,
            updatedAt: result.rows[0].updated_at
        };
    }
    getWeekNumber(date) {
        const startOfYear = new Date(date.getFullYear(), 0, 1);
        const pastDaysOfYear = (date.getTime() - startOfYear.getTime()) / 86400000;
        return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
    }
    getWeekStart(date) {
        const start = new Date(date);
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
        return new Date(start.setDate(diff));
    }
    getWeekEnd(date) {
        const start = this.getWeekStart(date);
        return new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
    }
    calculateNextRun(frequency) {
        // Simple weekly calculation - would need proper cron parsing
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        return nextWeek;
    }
    mapWeeklyReportRow(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            projectName: row.project_name,
            reportWeek: row.report_week,
            startDate: row.start_date,
            endDate: row.end_date,
            generatedAt: row.generated_at,
            summary: JSON.parse(row.summary),
            phases: JSON.parse(row.phases),
            budget: JSON.parse(row.budget),
            highlights: JSON.parse(row.highlights),
            media: JSON.parse(row.media),
            schedule: JSON.parse(row.schedule),
            quality: JSON.parse(row.quality),
            conditions: JSON.parse(row.conditions),
            recommendations: JSON.parse(row.recommendations),
            stakeholderSummary: JSON.parse(row.stakeholder_summary),
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
    mapMonthlyReportRow(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            projectName: row.project_name,
            reportMonth: row.report_month,
            startDate: row.start_date,
            endDate: row.end_date,
            generatedAt: row.generated_at,
            overview: JSON.parse(row.overview),
            weeklyBreakdown: JSON.parse(row.weekly_breakdown),
            financialAnalysis: JSON.parse(row.financial_analysis),
            performance: JSON.parse(row.performance),
            executiveSummary: JSON.parse(row.executive_summary),
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
    mapDatabaseRowToSchedule(row) {
        return {
            id: row.id,
            projectId: row.project_id,
            templateId: row.template_id,
            type: row.type,
            frequency: row.frequency,
            isActive: row.is_active,
            nextRun: row.next_run,
            lastRun: row.last_run,
            recipients: JSON.parse(row.recipients),
            settings: JSON.parse(row.settings),
            userId: row.user_id,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
}
exports.ReportService = ReportService;
exports.reportService = new ReportService();
//# sourceMappingURL=report.js.map