"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportRoutes = reportRoutes;
const report_1 = __importDefault(require("../controllers/report"));
const auth_1 = require("../middleware/auth");
async function reportRoutes(fastify) {
    // Apply authentication middleware to all routes
    fastify.addHook('preHandler', auth_1.authenticate);
    // Report generation endpoints
    fastify.post('/weekly', report_1.default.generateWeeklyReport.bind(report_1.default));
    fastify.post('/monthly', report_1.default.generateMonthlyReport.bind(report_1.default));
    // Report retrieval endpoints
    fastify.get('/', report_1.default.getReports.bind(report_1.default));
    fastify.get('/:reportId', report_1.default.getReportById.bind(report_1.default));
    // Report scheduling endpoints
    fastify.post('/schedule', report_1.default.scheduleReport.bind(report_1.default));
    fastify.get('/schedules', report_1.default.getReportSchedules.bind(report_1.default));
    fastify.put('/schedules/:scheduleId', report_1.default.updateReportSchedule.bind(report_1.default));
    fastify.delete('/schedules/:scheduleId', report_1.default.deleteReportSchedule.bind(report_1.default));
    // Manual execution of scheduled reports
    fastify.post('/execute-scheduled', report_1.default.executeScheduledReports.bind(report_1.default));
    // Analytics and summary endpoints
    fastify.get('/analytics/:projectId', report_1.default.getReportAnalytics.bind(report_1.default));
    fastify.get('/summary', report_1.default.getReportSummary.bind(report_1.default));
    // Health check
    fastify.get('/health', { preHandler: [] }, report_1.default.healthCheck.bind(report_1.default));
}
//# sourceMappingURL=report.js.map