import request from 'supertest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { testDb } from './setup';

describe('Reports API', () => {
  let app: FastifyInstance;
  let authToken: string;
  let userId: string;
  let projectId: string;

  beforeAll(async () => {
    app = buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Register and login user
    const registerResponse = await request(app.server)
      .post('/api/v1/auth/register')
      .send({
        email: 'report@example.com',
        password: 'TestPassword123!',
        fullName: 'Report Test User',
      });

    authToken = registerResponse.body.data.token;
    userId = registerResponse.body.data.user.id;

    // Create test project
    const projectResponse = await request(app.server)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Report Test Project',
        description: 'Project for testing reports',
        startDate: '2024-01-15',
        expectedEndDate: '2024-12-15',
        budget: 300000,
        address: {
          street: 'Report Street, 123',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01234-567',
        },
      });

    projectId = projectResponse.body.data.id;

    // Add some test data for reports
    await setupTestData();
  });

  const setupTestData = async () => {
    // Add materials
    const materials = [
      {
        name: 'Cimento CP-II-E-32',
        category: 'Estrutural',
        quantity: 100,
        unit: 'sacos',
        unitPrice: 30.00,
        supplier: 'Construção S.A.',
      },
      {
        name: 'Tijolo Furado',
        category: 'Alvenaria',
        quantity: 5000,
        unit: 'unidades',
        unitPrice: 0.80,
        supplier: 'Cerâmica Ltda',
      },
      {
        name: 'Tinta Acrílica Branca',
        category: 'Acabamento',
        quantity: 20,
        unit: 'latas',
        unitPrice: 45.00,
        supplier: 'Tintas & Cores',
      },
    ];

    for (const material of materials) {
      await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(material);
    }

    // Add progress photos
    const mockPhotoData = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/';
    
    try {
      await request(app.server)
        .post(`/api/v1/projects/${projectId}/photos`)
        .set('Authorization', `Bearer ${authToken}`)
        .attach('photo', Buffer.from(mockPhotoData.split(',')[1], 'base64'), 'test-photo.jpg')
        .field('description', 'Progresso da fundação')
        .field('phaseId', '1');
    } catch (error) {
      // Skip if photo upload fails in test environment
      console.log('Photo upload skipped in test environment');
    }
  };

  describe('POST /api/v1/projects/:projectId/reports/weekly', () => {
    const validWeeklyReportRequest = {
      weekStartDate: '2024-08-12',
      weekEndDate: '2024-08-18',
      includePhotos: true,
      includeMaterials: true,
      includeBudget: true,
    };

    it('should generate weekly report successfully', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validWeeklyReportRequest)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.type).toBe('weekly');
      expect(response.body.data.projectId).toBe(projectId);
      expect(response.body.data).toHaveProperty('reportData');
      expect(response.body.data).toHaveProperty('generatedAt');

      const reportData = response.body.data.reportData;
      expect(reportData).toHaveProperty('summary');
      expect(reportData).toHaveProperty('progress');
      expect(reportData).toHaveProperty('budget');
      expect(reportData).toHaveProperty('materials');
      expect(reportData).toHaveProperty('recommendations');
    });

    it('should include budget analysis in report', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validWeeklyReportRequest)
        .expect(201);

      const budget = response.body.data.reportData.budget;
      expect(budget).toHaveProperty('totalBudget');
      expect(budget).toHaveProperty('totalSpent');
      expect(budget).toHaveProperty('remainingBudget');
      expect(budget).toHaveProperty('spentPercentage');
      expect(budget.totalBudget).toBe(300000);
    });

    it('should include material summary', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validWeeklyReportRequest)
        .expect(201);

      const materials = response.body.data.reportData.materials;
      expect(materials).toHaveProperty('totalCost');
      expect(materials).toHaveProperty('itemCount');
      expect(materials).toHaveProperty('byCategory');
      expect(Array.isArray(materials.recentPurchases)).toBe(true);
    });

    it('should include progress analysis', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validWeeklyReportRequest)
        .expect(201);

      const progress = response.body.data.reportData.progress;
      expect(progress).toHaveProperty('overallProgress');
      expect(progress).toHaveProperty('phases');
      expect(progress).toHaveProperty('isOnSchedule');
      expect(Array.isArray(progress.phases)).toBe(true);
    });

    it('should generate AI recommendations', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validWeeklyReportRequest)
        .expect(201);

      const recommendations = response.body.data.reportData.recommendations;
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeGreaterThan(0);
      
      if (recommendations.length > 0) {
        expect(recommendations[0]).toHaveProperty('type');
        expect(recommendations[0]).toHaveProperty('title');
        expect(recommendations[0]).toHaveProperty('description');
        expect(recommendations[0]).toHaveProperty('priority');
      }
    });

    it('should validate date range', async () => {
      const invalidRequest = {
        ...validWeeklyReportRequest,
        weekStartDate: '2024-08-18',
        weekEndDate: '2024-08-12', // End before start
      };

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidRequest)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('date');
    });

    it('should require authentication', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .send(validWeeklyReportRequest)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/projects/:projectId/reports/monthly', () => {
    const validMonthlyReportRequest = {
      month: 8,
      year: 2024,
      includePhotos: true,
      includeMaterials: true,
      includeBudget: true,
      includeComparisons: true,
    };

    it('should generate monthly report successfully', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/monthly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validMonthlyReportRequest)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.type).toBe('monthly');
      expect(response.body.data.projectId).toBe(projectId);
      expect(response.body.data).toHaveProperty('reportData');

      const reportData = response.body.data.reportData;
      expect(reportData).toHaveProperty('summary');
      expect(reportData).toHaveProperty('monthlyProgress');
      expect(reportData).toHaveProperty('financialSummary');
      expect(reportData).toHaveProperty('materialUsage');
    });

    it('should include monthly comparisons', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/monthly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validMonthlyReportRequest)
        .expect(201);

      const reportData = response.body.data.reportData;
      expect(reportData).toHaveProperty('comparisons');
      expect(reportData.comparisons).toHaveProperty('previousMonth');
      expect(reportData.comparisons).toHaveProperty('plannedVsActual');
    });

    it('should validate month and year', async () => {
      const invalidRequest = {
        ...validMonthlyReportRequest,
        month: 13, // Invalid month
      };

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/monthly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidRequest)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/projects/:projectId/reports', () => {
    beforeEach(async () => {
      // Generate test reports
      await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          weekStartDate: '2024-08-05',
          weekEndDate: '2024-08-11',
          includePhotos: true,
          includeMaterials: true,
          includeBudget: true,
        });

      await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/monthly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          month: 8,
          year: 2024,
          includePhotos: true,
          includeMaterials: true,
          includeBudget: true,
        });
    });

    it('should return project reports successfully', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/reports`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(2);

      const report = response.body.data[0];
      expect(report).toHaveProperty('id');
      expect(report).toHaveProperty('type');
      expect(report).toHaveProperty('generatedAt');
      expect(report.projectId).toBe(projectId);
    });

    it('should support pagination', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/reports?page=1&limit=1`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination).toHaveProperty('total');
      expect(response.body.pagination).toHaveProperty('page');
    });

    it('should filter by report type', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/reports?type=weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach((report: any) => {
        expect(report.type).toBe('weekly');
      });
    });

    it('should sort by generation date', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/reports?sortOrder=desc`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      const reports = response.body.data;
      
      for (let i = 0; i < reports.length - 1; i++) {
        const currentDate = new Date(reports[i].generatedAt);
        const nextDate = new Date(reports[i + 1].generatedAt);
        expect(currentDate.getTime()).toBeGreaterThanOrEqual(nextDate.getTime());
      }
    });
  });

  describe('GET /api/v1/reports/:id', () => {
    let reportId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          weekStartDate: '2024-08-12',
          weekEndDate: '2024-08-18',
          includePhotos: true,
          includeMaterials: true,
          includeBudget: true,
        });

      reportId = response.body.data.id;
    });

    it('should return report by id successfully', async () => {
      const response = await request(app.server)
        .get(`/api/v1/reports/${reportId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(reportId);
      expect(response.body.data.projectId).toBe(projectId);
      expect(response.body.data).toHaveProperty('reportData');
    });

    it('should return 404 for non-existent report', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .get(`/api/v1/reports/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should not allow access to other users reports', async () => {
      const otherUserResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send({
          email: 'other-report@example.com',
          password: 'TestPassword123!',
          fullName: 'Other Report User',
        });

      const otherToken = otherUserResponse.body.data.token;

      const response = await request(app.server)
        .get(`/api/v1/reports/${reportId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/reports/:id', () => {
    let reportId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          weekStartDate: '2024-08-12',
          weekEndDate: '2024-08-18',
          includePhotos: true,
          includeMaterials: true,
          includeBudget: true,
        });

      reportId = response.body.data.id;
    });

    it('should delete report successfully', async () => {
      const response = await request(app.server)
        .delete(`/api/v1/reports/${reportId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify report is deleted
      await request(app.server)
        .get(`/api/v1/reports/${reportId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 for non-existent report', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .delete(`/api/v1/reports/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Report Export', () => {
    let reportId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          weekStartDate: '2024-08-12',
          weekEndDate: '2024-08-18',
          includePhotos: true,
          includeMaterials: true,
          includeBudget: true,
        });

      reportId = response.body.data.id;
    });

    it('should export report as PDF', async () => {
      const response = await request(app.server)
        .get(`/api/v1/reports/${reportId}/export?format=pdf`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.headers['content-type']).toContain('application/pdf');
      expect(response.headers['content-disposition']).toContain('attachment');
    });

    it('should export report as Excel', async () => {
      const response = await request(app.server)
        .get(`/api/v1/reports/${reportId}/export?format=xlsx`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.headers['content-type']).toContain('spreadsheet');
      expect(response.headers['content-disposition']).toContain('attachment');
    });

    it('should return validation error for unsupported format', async () => {
      const response = await request(app.server)
        .get(`/api/v1/reports/${reportId}/export?format=txt`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Report Scheduling', () => {
    const scheduleData = {
      type: 'weekly',
      frequency: 'weekly',
      dayOfWeek: 1, // Monday
      enabled: true,
      email: 'test@example.com',
    };

    it('should create report schedule', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/schedule`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(scheduleData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.type).toBe(scheduleData.type);
      expect(response.body.data.frequency).toBe(scheduleData.frequency);
      expect(response.body.data.enabled).toBe(scheduleData.enabled);
    });

    it('should get report schedules', async () => {
      await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/schedule`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(scheduleData);

      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/reports/schedule`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('Report Analytics', () => {
    beforeEach(async () => {
      // Generate multiple reports for analytics
      const dates = [
        ['2024-07-15', '2024-07-21'],
        ['2024-07-22', '2024-07-28'],
        ['2024-07-29', '2024-08-04'],
        ['2024-08-05', '2024-08-11'],
      ];

      for (const [start, end] of dates) {
        await request(app.server)
          .post(`/api/v1/projects/${projectId}/reports/weekly`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            weekStartDate: start,
            weekEndDate: end,
            includePhotos: true,
            includeMaterials: true,
            includeBudget: true,
          });
      }
    });

    it('should return report analytics', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/reports/analytics`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalReports');
      expect(response.body.data).toHaveProperty('reportsByType');
      expect(response.body.data).toHaveProperty('trendAnalysis');
      expect(response.body.data.totalReports).toBeGreaterThanOrEqual(4);
    });

    it('should show budget trend over time', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/reports/analytics`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const trendAnalysis = response.body.data.trendAnalysis;
      expect(trendAnalysis).toHaveProperty('budgetTrend');
      expect(trendAnalysis).toHaveProperty('progressTrend');
      expect(Array.isArray(trendAnalysis.budgetTrend)).toBe(true);
    });
  });

  describe('Performance Tests', () => {
    it('should generate report within acceptable time', async () => {
      const startTime = Date.now();
      
      await request(app.server)
        .post(`/api/v1/projects/${projectId}/reports/weekly`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          weekStartDate: '2024-08-12',
          weekEndDate: '2024-08-18',
          includePhotos: true,
          includeMaterials: true,
          includeBudget: true,
        })
        .expect(201);

      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Report should be generated within 5 seconds
      expect(duration).toBeLessThan(5000);
    });

    it('should handle concurrent report generation', async () => {
      const requests = Array(5).fill(null).map((_, index) =>
        request(app.server)
          .post(`/api/v1/projects/${projectId}/reports/weekly`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            weekStartDate: '2024-08-12',
            weekEndDate: '2024-08-18',
            includePhotos: true,
            includeMaterials: true,
            includeBudget: true,
          })
      );

      const responses = await Promise.all(requests);
      
      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
      });
    }, 15000);
  });
});