import { FastifyRequest, FastifyReply } from 'fastify';
import { CreateWeeklyReportRequest, CreateMonthlyReportRequest, ReportQueryParams } from '../types/report';
declare class ReportController {
    generateWeeklyReport(request: FastifyRequest<{
        Body: CreateWeeklyReportRequest;
    }>, reply: FastifyReply): Promise<void>;
    generateMonthlyReport(request: FastifyRequest<{
        Body: CreateMonthlyReportRequest;
    }>, reply: FastifyReply): Promise<void>;
    getReports(request: FastifyRequest<{
        Querystring: ReportQueryParams;
    }>, reply: FastifyReply): Promise<void>;
    getReportById(request: FastifyRequest<{
        Params: {
            reportId: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    scheduleReport(request: FastifyRequest<{
        Body: {
            projectId: string;
            templateId?: string;
            type: 'weekly' | 'monthly';
            frequency: string;
            recipients: Array<{
                email: string;
                role: 'owner' | 'contractor' | 'supervisor' | 'observer';
                format: 'pdf' | 'email' | 'both';
            }>;
            settings: {
                includePhotos: boolean;
                includeFinancials: boolean;
                language: 'pt-BR' | 'en-US';
                format: 'standard' | 'executive' | 'detailed';
            };
        };
    }>, reply: FastifyReply): Promise<void>;
    getReportSchedules(request: FastifyRequest<{
        Querystring: {
            projectId?: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    updateReportSchedule(request: FastifyRequest<{
        Params: {
            scheduleId: string;
        };
        Body: {
            isActive?: boolean;
            frequency?: string;
            recipients?: Array<{
                email: string;
                role: 'owner' | 'contractor' | 'supervisor' | 'observer';
                format: 'pdf' | 'email' | 'both';
            }>;
            settings?: {
                includePhotos?: boolean;
                includeFinancials?: boolean;
                language?: 'pt-BR' | 'en-US';
                format?: 'standard' | 'executive' | 'detailed';
            };
        };
    }>, reply: FastifyReply): Promise<never>;
    deleteReportSchedule(request: FastifyRequest<{
        Params: {
            scheduleId: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    executeScheduledReports(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    getReportAnalytics(request: FastifyRequest<{
        Params: {
            projectId: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    getReportSummary(request: FastifyRequest<{
        Querystring: {
            projectId?: string;
            days?: string;
        };
    }>, reply: FastifyReply): Promise<void>;
    healthCheck(request: FastifyRequest, reply: FastifyReply): Promise<void>;
}
declare const reportController: ReportController;
export default reportController;
//# sourceMappingURL=report.d.ts.map