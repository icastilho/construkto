import { WeeklyReport, MonthlyReport, ReportSchedule, CreateWeeklyReportRequest, CreateMonthlyReportRequest, ReportQueryParams, ReportAnalytics } from '../types/report';
export declare class ReportService {
    private reportLogger;
    generateWeeklyReport(request: CreateWeeklyReportRequest, userId: string): Promise<WeeklyReport>;
    generateMonthlyReport(request: CreateMonthlyReportRequest, userId: string): Promise<MonthlyReport>;
    getReports(params: ReportQueryParams, userId: string): Promise<{
        reports: Array<WeeklyReport | MonthlyReport>;
        pagination: {
            total: number;
            limit: number;
            offset: number;
            hasMore: boolean;
        };
    }>;
    getReportById(reportId: string, userId: string): Promise<WeeklyReport | MonthlyReport | null>;
    scheduleReport(schedule: Omit<ReportSchedule, 'id' | 'createdAt' | 'updatedAt'>, userId: string): Promise<ReportSchedule>;
    getReportSchedules(userId: string, projectId?: string): Promise<ReportSchedule[]>;
    updateReportSchedule(scheduleId: string, updates: Partial<ReportSchedule>, userId: string): Promise<ReportSchedule | null>;
    deleteReportSchedule(scheduleId: string, userId: string): Promise<boolean>;
    executeScheduledReports(userId?: string): Promise<Array<{
        scheduleId: string;
        status: string;
        reportId?: string;
    }>>;
    getReportAnalytics(projectId: string, userId: string): Promise<ReportAnalytics>;
    getReportSummary(userId: string, projectId?: string, days?: number): Promise<any>;
    healthCheck(): Promise<{
        status: string;
        timestamp: Date;
    }>;
    private calculateWeeklyMetrics;
    private getPhaseProgressForWeek;
    private getWeeklyExpenses;
    private getFeaturedPhotos;
    private generateHighlights;
    private generateRecommendations;
    private formatBudgetAlerts;
    private identifyCriticalPath;
    private calculateWorkableDays;
    private generateOwnerMessage;
    private saveWeeklyReport;
    private saveMonthlyReport;
    private getWeekNumber;
    private getWeekStart;
    private getWeekEnd;
    private calculateNextRun;
    private mapWeeklyReportRow;
    private mapMonthlyReportRow;
    private mapDatabaseRowToSchedule;
}
export declare const reportService: ReportService;
//# sourceMappingURL=report.d.ts.map