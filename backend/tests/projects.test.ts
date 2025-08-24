import request from 'supertest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { testDb } from './setup';

describe('Projects API', () => {
  let app: FastifyInstance;
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    app = buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Register and login user for each test
    const registerResponse = await request(app.server)
      .post('/api/v1/auth/register')
      .send({
        email: 'project@example.com',
        password: 'TestPassword123!',
        fullName: 'Project Test User',
      });

    authToken = registerResponse.body.data.token;
    userId = registerResponse.body.data.user.id;
  });

  describe('POST /api/v1/projects', () => {
    const validProject = {
      name: 'Casa dos Sonhos',
      description: 'Construção de casa residencial de 150m²',
      startDate: '2024-01-15',
      expectedEndDate: '2024-12-15',
      budget: 250000,
      address: {
        street: 'Rua das Flores, 123',
        neighborhood: 'Vila Nova',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01234-567',
      },
    };

    it('should create a new project successfully', async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validProject)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(validProject.name);
      expect(response.body.data.description).toBe(validProject.description);
      expect(response.body.data.budget).toBe(validProject.budget);
      expect(response.body.data.status).toBe('planejamento');
      expect(response.body.data.userId).toBe(userId);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('createdAt');
    });

    it('should create project with predefined phases', async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validProject)
        .expect(201);

      const projectId = response.body.data.id;

      // Check that default phases were created
      const phasesResponse = await request(app.server)
        .get(`/api/v1/projects/${projectId}/phases`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const phases = phasesResponse.body.data;
      expect(phases).toHaveLength(5);
      
      const phaseNames = phases.map((p: any) => p.name);
      expect(phaseNames).toContain('Fundação');
      expect(phaseNames).toContain('Estrutura');
      expect(phaseNames).toContain('Alvenaria');
      expect(phaseNames).toContain('Instalações');
      expect(phaseNames).toContain('Acabamento');
    });

    it('should return validation error for missing required fields', async () => {
      const incompleteProject = {
        name: 'Test Project',
      };

      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(incompleteProject)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeTruthy();
    });

    it('should return validation error for invalid dates', async () => {
      const invalidProject = {
        ...validProject,
        startDate: '2024-12-15',
        expectedEndDate: '2024-01-15', // End before start
      };

      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidProject)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('date');
    });

    it('should return validation error for negative budget', async () => {
      const invalidProject = {
        ...validProject,
        budget: -1000,
      };

      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidProject)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should require authentication', async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .send(validProject)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/projects', () => {
    beforeEach(async () => {
      // Create test projects
      const projects = [
        {
          name: 'Projeto A',
          description: 'Descrição A',
          startDate: '2024-01-01',
          expectedEndDate: '2024-06-01',
          budget: 100000,
          address: {
            street: 'Rua A, 123',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01000-000',
          },
        },
        {
          name: 'Projeto B',
          description: 'Descrição B',
          startDate: '2024-02-01',
          expectedEndDate: '2024-07-01',
          budget: 200000,
          address: {
            street: 'Rua B, 456',
            city: 'Rio de Janeiro',
            state: 'RJ',
            zipCode: '02000-000',
          },
        },
      ];

      for (const project of projects) {
        await request(app.server)
          .post('/api/v1/projects')
          .set('Authorization', `Bearer ${authToken}`)
          .send(project);
      }
    });

    it('should return user projects successfully', async () => {
      const response = await request(app.server)
        .get('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].name).toBeTruthy();
      expect(response.body.data[0].userId).toBe(userId);
    });

    it('should support pagination', async () => {
      const response = await request(app.server)
        .get('/api/v1/projects?page=1&limit=1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination.total).toBe(2);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(1);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    it('should filter by status', async () => {
      // Update one project status
      const projects = await request(app.server)
        .get('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`);

      await request(app.server)
        .put(`/api/v1/projects/${projects.body.data[0].id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'em_andamento' });

      const response = await request(app.server)
        .get('/api/v1/projects?status=em_andamento')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe('em_andamento');
    });

    it('should require authentication', async () => {
      const response = await request(app.server)
        .get('/api/v1/projects')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/projects/:id', () => {
    let projectId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Project',
          description: 'Test Description',
          startDate: '2024-01-15',
          expectedEndDate: '2024-12-15',
          budget: 150000,
          address: {
            street: 'Test Street',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345-678',
          },
        });

      projectId = response.body.data.id;
    });

    it('should return project by id successfully', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(projectId);
      expect(response.body.data.name).toBe('Test Project');
      expect(response.body.data.userId).toBe(userId);
    });

    it('should return 404 for non-existent project', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .get(`/api/v1/projects/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid UUID', async () => {
      const response = await request(app.server)
        .get('/api/v1/projects/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should not allow access to other users projects', async () => {
      // Register another user
      const otherUserResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send({
          email: 'other@example.com',
          password: 'TestPassword123!',
          fullName: 'Other User',
        });

      const otherToken = otherUserResponse.body.data.token;

      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/projects/:id', () => {
    let projectId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Original Project',
          description: 'Original Description',
          startDate: '2024-01-15',
          expectedEndDate: '2024-12-15',
          budget: 150000,
          address: {
            street: 'Original Street',
            city: 'Original City',
            state: 'OR',
            zipCode: '12345-678',
          },
        });

      projectId = response.body.data.id;
    });

    it('should update project successfully', async () => {
      const updateData = {
        name: 'Updated Project',
        description: 'Updated Description',
        budget: 200000,
        status: 'em_andamento',
      };

      const response = await request(app.server)
        .put(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.description).toBe(updateData.description);
      expect(response.body.data.budget).toBe(updateData.budget);
      expect(response.body.data.status).toBe(updateData.status);
      expect(response.body.data).toHaveProperty('updatedAt');
    });

    it('should validate status values', async () => {
      const response = await request(app.server)
        .put(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'invalid_status' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent project', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .put(`/api/v1/projects/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Name' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should not allow updating other users projects', async () => {
      const otherUserResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send({
          email: 'other2@example.com',
          password: 'TestPassword123!',
          fullName: 'Other User 2',
        });

      const otherToken = otherUserResponse.body.data.token;

      const response = await request(app.server)
        .put(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ name: 'Hacked Name' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/projects/:id', () => {
    let projectId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Delete Test Project',
          description: 'To be deleted',
          startDate: '2024-01-15',
          expectedEndDate: '2024-12-15',
          budget: 150000,
          address: {
            street: 'Delete Street',
            city: 'Delete City',
            state: 'DL',
            zipCode: '12345-678',
          },
        });

      projectId = response.body.data.id;
    });

    it('should delete project successfully', async () => {
      const response = await request(app.server)
        .delete(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify project is deleted
      await request(app.server)
        .get(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 for non-existent project', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .delete(`/api/v1/projects/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should not allow deleting other users projects', async () => {
      const otherUserResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send({
          email: 'other3@example.com',
          password: 'TestPassword123!',
          fullName: 'Other User 3',
        });

      const otherToken = otherUserResponse.body.data.token;

      const response = await request(app.server)
        .delete(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);

      // Verify project still exists for original user
      await request(app.server)
        .get(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });
  });

  describe('GET /api/v1/projects/:id/phases', () => {
    let projectId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Phases Test Project',
          description: 'For testing phases',
          startDate: '2024-01-15',
          expectedEndDate: '2024-12-15',
          budget: 150000,
          address: {
            street: 'Phases Street',
            city: 'Phases City',
            state: 'PH',
            zipCode: '12345-678',
          },
        });

      projectId = response.body.data.id;
    });

    it('should return project phases', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/phases`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(5);
      
      const phase = response.body.data[0];
      expect(phase).toHaveProperty('id');
      expect(phase).toHaveProperty('name');
      expect(phase).toHaveProperty('description');
      expect(phase).toHaveProperty('order');
      expect(phase).toHaveProperty('status');
      expect(phase.projectId).toBe(projectId);
    });

    it('should return phases in correct order', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/phases`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const phases = response.body.data;
      for (let i = 0; i < phases.length - 1; i++) {
        expect(phases[i].order).toBeLessThan(phases[i + 1].order);
      }
    });
  });

  describe('Project Statistics', () => {
    let projectId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Stats Test Project',
          description: 'For testing statistics',
          startDate: '2024-01-15',
          expectedEndDate: '2024-12-15',
          budget: 300000,
          address: {
            street: 'Stats Street',
            city: 'Stats City',
            state: 'ST',
            zipCode: '12345-678',
          },
        });

      projectId = response.body.data.id;
    });

    it('should calculate project statistics correctly', async () => {
      // Add some materials to test budget calculations
      await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Cimento',
          category: 'Estrutural',
          quantity: 50,
          unit: 'sacos',
          unitPrice: 30.00,
          supplier: 'Test Supplier',
        });

      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const project = response.body.data;
      expect(project).toHaveProperty('statistics');
      expect(project.statistics).toHaveProperty('totalSpent');
      expect(project.statistics).toHaveProperty('budgetUsedPercentage');
      expect(project.statistics).toHaveProperty('remainingBudget');
    });
  });
});