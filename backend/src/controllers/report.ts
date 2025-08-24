import { FastifyRequest, FastifyReply } from 'fastify';
import { reportService } from '../services/report';
import { logger } from '../utils/logger';
import { 
  CreateWeeklyReportRequest, 
  CreateMonthlyReportRequest, 
  ReportQueryParams 
} from '../types/report';

class ReportController {
  // Generate weekly report
  async generateWeeklyReport(request: FastifyRequest<{
    Body: CreateWeeklyReportRequest;
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const report = await reportService.generateWeeklyReport(request.body, userId);

      logger.info('Weekly report generated successfully', {
        userId,
        reportId: report.id,
        projectId: request.body.projectId
      });

      reply.status(201).send({
        success: true,
        data: report,
        message: 'Relatório semanal gerado com sucesso'
      });
    } catch (error) {
      logger.error('Error generating weekly report', {
        error: error.message,
        userId: request.user?.id,
        projectId: request.body?.projectId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao gerar relatório semanal'
      });
    }
  }

  // Generate monthly report
  async generateMonthlyReport(request: FastifyRequest<{
    Body: CreateMonthlyReportRequest;
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const report = await reportService.generateMonthlyReport(request.body, userId);

      logger.info('Monthly report generated successfully', {
        userId,
        reportId: report.id,
        projectId: request.body.projectId
      });

      reply.status(201).send({
        success: true,
        data: report,
        message: 'Relatório mensal gerado com sucesso'
      });
    } catch (error) {
      logger.error('Error generating monthly report', {
        error: error.message,
        userId: request.user?.id,
        projectId: request.body?.projectId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao gerar relatório mensal'
      });
    }
  }

  // Get reports with filters
  async getReports(request: FastifyRequest<{
    Querystring: ReportQueryParams;
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const reports = await reportService.getReports(request.query, userId);

      reply.send({
        success: true,
        data: reports,
        message: 'Relatórios recuperados com sucesso'
      });
    } catch (error) {
      logger.error('Error fetching reports', {
        error: error.message,
        userId: request.user?.id,
        query: request.query
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao buscar relatórios'
      });
    }
  }

  // Get specific report by ID
  async getReportById(request: FastifyRequest<{
    Params: { reportId: string };
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const { reportId } = request.params;
      
      const report = await reportService.getReportById(reportId, userId);

      if (!report) {
        return reply.status(404).send({
          success: false,
          message: 'Relatório não encontrado'
        });
      }

      reply.send({
        success: true,
        data: report,
        message: 'Relatório recuperado com sucesso'
      });
    } catch (error) {
      logger.error('Error fetching report by ID', {
        error: error.message,
        userId: request.user?.id,
        reportId: request.params?.reportId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao buscar relatório'
      });
    }
  }

  // Schedule report generation
  async scheduleReport(request: FastifyRequest<{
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
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const schedule = await reportService.scheduleReport(request.body, userId);

      logger.info('Report schedule created successfully', {
        userId,
        scheduleId: schedule.id,
        projectId: request.body.projectId,
        type: request.body.type
      });

      reply.status(201).send({
        success: true,
        data: schedule,
        message: 'Agendamento de relatório criado com sucesso'
      });
    } catch (error) {
      logger.error('Error scheduling report', {
        error: error.message,
        userId: request.user?.id,
        projectId: request.body?.projectId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao agendar relatório'
      });
    }
  }

  // Get report schedules
  async getReportSchedules(request: FastifyRequest<{
    Querystring: { projectId?: string };
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const { projectId } = request.query;
      
      const schedules = await reportService.getReportSchedules(userId, projectId);

      reply.send({
        success: true,
        data: schedules,
        message: 'Agendamentos recuperados com sucesso'
      });
    } catch (error) {
      logger.error('Error fetching report schedules', {
        error: error.message,
        userId: request.user?.id,
        projectId: request.query?.projectId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao buscar agendamentos'
      });
    }
  }

  // Update report schedule
  async updateReportSchedule(request: FastifyRequest<{
    Params: { scheduleId: string };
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
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const { scheduleId } = request.params;
      
      const schedule = await reportService.updateReportSchedule(scheduleId, request.body, userId);

      if (!schedule) {
        return reply.status(404).send({
          success: false,
          message: 'Agendamento não encontrado'
        });
      }

      logger.info('Report schedule updated successfully', {
        userId,
        scheduleId,
        updates: Object.keys(request.body)
      });

      reply.send({
        success: true,
        data: schedule,
        message: 'Agendamento atualizado com sucesso'
      });
    } catch (error) {
      logger.error('Error updating report schedule', {
        error: error.message,
        userId: request.user?.id,
        scheduleId: request.params?.scheduleId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao atualizar agendamento'
      });
    }
  }

  // Delete report schedule
  async deleteReportSchedule(request: FastifyRequest<{
    Params: { scheduleId: string };
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const { scheduleId } = request.params;
      
      const deleted = await reportService.deleteReportSchedule(scheduleId, userId);

      if (!deleted) {
        return reply.status(404).send({
          success: false,
          message: 'Agendamento não encontrado'
        });
      }

      logger.info('Report schedule deleted successfully', {
        userId,
        scheduleId
      });

      reply.send({
        success: true,
        message: 'Agendamento removido com sucesso'
      });
    } catch (error) {
      logger.error('Error deleting report schedule', {
        error: error.message,
        userId: request.user?.id,
        scheduleId: request.params?.scheduleId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao remover agendamento'
      });
    }
  }

  // Execute scheduled reports manually
  async executeScheduledReports(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const results = await reportService.executeScheduledReports(userId);

      logger.info('Scheduled reports executed manually', {
        userId,
        executedCount: results.length
      });

      reply.send({
        success: true,
        data: results,
        message: `${results.length} relatórios agendados executados com sucesso`
      });
    } catch (error) {
      logger.error('Error executing scheduled reports', {
        error: error.message,
        userId: request.user?.id
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao executar relatórios agendados'
      });
    }
  }

  // Get report analytics
  async getReportAnalytics(request: FastifyRequest<{
    Params: { projectId: string };
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const { projectId } = request.params;
      
      const analytics = await reportService.getReportAnalytics(projectId, userId);

      reply.send({
        success: true,
        data: analytics,
        message: 'Análises de relatórios recuperadas com sucesso'
      });
    } catch (error) {
      logger.error('Error fetching report analytics', {
        error: error.message,
        userId: request.user?.id,
        projectId: request.params?.projectId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao buscar análises de relatórios'
      });
    }
  }

  // Generate report summary for dashboard
  async getReportSummary(request: FastifyRequest<{
    Querystring: { projectId?: string; days?: string };
  }>, reply: FastifyReply) {
    try {
      const userId = request.user.id;
      const { projectId, days = '30' } = request.query;
      
      const summary = await reportService.getReportSummary(userId, projectId, parseInt(days));

      reply.send({
        success: true,
        data: summary,
        message: 'Resumo de relatórios recuperado com sucesso'
      });
    } catch (error) {
      logger.error('Error fetching report summary', {
        error: error.message,
        userId: request.user?.id,
        projectId: request.query?.projectId
      });

      reply.status(500).send({
        success: false,
        message: 'Erro ao buscar resumo de relatórios'
      });
    }
  }

  // Health check
  async healthCheck(request: FastifyRequest, reply: FastifyReply) {
    try {
      const health = await reportService.healthCheck();
      
      reply.send({
        success: true,
        data: health,
        message: 'Serviço de relatórios operacional'
      });
    } catch (error) {
      logger.error('Report service health check failed', {
        error: error.message
      });

      reply.status(503).send({
        success: false,
        message: 'Serviço de relatórios indisponível'
      });
    }
  }
}

const reportController = new ReportController();
export default reportController;