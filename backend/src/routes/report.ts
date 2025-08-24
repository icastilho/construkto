import { FastifyInstance } from 'fastify';
import reportController from '../controllers/report';
import { authenticate } from '../middleware/auth';

export async function reportRoutes(fastify: FastifyInstance) {
  // Apply authentication middleware to all routes
  fastify.addHook('preHandler', authenticate);

  // Report generation endpoints
  fastify.post('/weekly', reportController.generateWeeklyReport.bind(reportController));
  fastify.post('/monthly', reportController.generateMonthlyReport.bind(reportController));

  // Report retrieval endpoints
  fastify.get('/', reportController.getReports.bind(reportController));
  fastify.get('/:reportId', reportController.getReportById.bind(reportController));

  // Report scheduling endpoints
  fastify.post('/schedule', reportController.scheduleReport.bind(reportController));
  fastify.get('/schedules', reportController.getReportSchedules.bind(reportController));
  fastify.put('/schedules/:scheduleId', reportController.updateReportSchedule.bind(reportController));
  fastify.delete('/schedules/:scheduleId', reportController.deleteReportSchedule.bind(reportController));

  // Manual execution of scheduled reports
  fastify.post('/execute-scheduled', reportController.executeScheduledReports.bind(reportController));

  // Analytics and summary endpoints
  fastify.get('/analytics/:projectId', reportController.getReportAnalytics.bind(reportController));
  fastify.get('/summary', reportController.getReportSummary.bind(reportController));

  // Health check
  fastify.get('/health', { preHandler: [] }, reportController.healthCheck.bind(reportController));
}