import request from 'supertest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { testDb } from './setup';

describe('Materials API', () => {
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
        email: 'material@example.com',
        password: 'TestPassword123!',
        fullName: 'Material Test User',
      });

    authToken = registerResponse.body.data.token;
    userId = registerResponse.body.data.user.id;

    // Create test project
    const projectResponse = await request(app.server)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Material Test Project',
        description: 'Project for testing materials',
        startDate: '2024-01-15',
        expectedEndDate: '2024-12-15',
        budget: 250000,
        address: {
          street: 'Test Street, 123',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01234-567',
        },
      });

    projectId = projectResponse.body.data.id;
  });

  describe('POST /api/v1/projects/:projectId/materials', () => {
    const validMaterial = {
      name: 'Cimento CP-II-E-32',
      category: 'Estrutural',
      quantity: 50,
      unit: 'sacos',
      unitPrice: 28.50,
      supplier: 'Casa & Construção',
      notes: 'Material de alta qualidade',
    };

    it('should create a new material successfully', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validMaterial)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(validMaterial.name);
      expect(response.body.data.category).toBe(validMaterial.category);
      expect(response.body.data.quantity).toBe(validMaterial.quantity);
      expect(response.body.data.unit).toBe(validMaterial.unit);
      expect(response.body.data.unitPrice).toBe(validMaterial.unitPrice);
      expect(response.body.data.totalPrice).toBe(validMaterial.quantity * validMaterial.unitPrice);
      expect(response.body.data.projectId).toBe(projectId);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('createdAt');
    });

    it('should validate required fields', async () => {
      const incompleteMaterial = {
        name: 'Test Material',
      };

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(incompleteMaterial)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeTruthy();
    });

    it('should validate quantity is positive', async () => {
      const invalidMaterial = {
        ...validMaterial,
        quantity: -5,
      };

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidMaterial)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should validate unit price is positive', async () => {
      const invalidMaterial = {
        ...validMaterial,
        unitPrice: -10.00,
      };

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidMaterial)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should validate category values', async () => {
      const invalidMaterial = {
        ...validMaterial,
        category: 'InvalidCategory',
      };

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidMaterial)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent project', async () => {
      const fakeProjectId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .post(`/api/v1/projects/${fakeProjectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validMaterial)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should require authentication', async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .send(validMaterial)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/projects/:projectId/materials', () => {
    beforeEach(async () => {
      // Create test materials
      const materials = [
        {
          name: 'Cimento CP-II-E-32',
          category: 'Estrutural',
          quantity: 50,
          unit: 'sacos',
          unitPrice: 28.50,
          supplier: 'Fornecedor A',
        },
        {
          name: 'Tijolo Furado',
          category: 'Alvenaria',
          quantity: 2000,
          unit: 'unidades',
          unitPrice: 0.65,
          supplier: 'Fornecedor B',
        },
        {
          name: 'Tinta Acrílica',
          category: 'Acabamento',
          quantity: 12,
          unit: 'latas',
          unitPrice: 45.90,
          supplier: 'Fornecedor C',
        },
      ];

      for (const material of materials) {
        await request(app.server)
          .post(`/api/v1/projects/${projectId}/materials`)
          .set('Authorization', `Bearer ${authToken}`)
          .send(material);
      }
    });

    it('should return project materials successfully', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.data[0]).toHaveProperty('name');
      expect(response.body.data[0]).toHaveProperty('totalPrice');
      expect(response.body.data[0].projectId).toBe(projectId);
    });

    it('should support pagination', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials?page=1&limit=2`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.total).toBe(3);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    it('should filter by category', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials?category=Estrutural`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].category).toBe('Estrutural');
    });

    it('should search by name', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials?search=cimento`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].name.toLowerCase()).toContain('cimento');
    });

    it('should sort by different fields', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials?sortBy=unitPrice&sortOrder=desc`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      
      // Verify descending order by unit price
      for (let i = 0; i < response.body.data.length - 1; i++) {
        expect(response.body.data[i].unitPrice).toBeGreaterThanOrEqual(
          response.body.data[i + 1].unitPrice
        );
      }
    });

    it('should calculate total project cost', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const expectedTotal = (50 * 28.50) + (2000 * 0.65) + (12 * 45.90);
      expect(response.body.summary.totalCost).toBe(expectedTotal);
      expect(response.body.summary.totalItems).toBe(3);
    });
  });

  describe('GET /api/v1/materials/:id', () => {
    let materialId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Material',
          category: 'Estrutural',
          quantity: 10,
          unit: 'kg',
          unitPrice: 15.00,
          supplier: 'Test Supplier',
        });

      materialId = response.body.data.id;
    });

    it('should return material by id successfully', async () => {
      const response = await request(app.server)
        .get(`/api/v1/materials/${materialId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(materialId);
      expect(response.body.data.name).toBe('Test Material');
      expect(response.body.data.projectId).toBe(projectId);
    });

    it('should return 404 for non-existent material', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .get(`/api/v1/materials/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should not allow access to other users materials', async () => {
      // Create another user
      const otherUserResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send({
          email: 'other@example.com',
          password: 'TestPassword123!',
          fullName: 'Other User',
        });

      const otherToken = otherUserResponse.body.data.token;

      const response = await request(app.server)
        .get(`/api/v1/materials/${materialId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/materials/:id', () => {
    let materialId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Original Material',
          category: 'Estrutural',
          quantity: 10,
          unit: 'kg',
          unitPrice: 15.00,
          supplier: 'Original Supplier',
        });

      materialId = response.body.data.id;
    });

    it('should update material successfully', async () => {
      const updateData = {
        name: 'Updated Material',
        quantity: 20,
        unitPrice: 18.00,
        supplier: 'Updated Supplier',
        notes: 'Updated notes',
      };

      const response = await request(app.server)
        .put(`/api/v1/materials/${materialId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.quantity).toBe(updateData.quantity);
      expect(response.body.data.unitPrice).toBe(updateData.unitPrice);
      expect(response.body.data.totalPrice).toBe(updateData.quantity * updateData.unitPrice);
      expect(response.body.data.notes).toBe(updateData.notes);
      expect(response.body.data).toHaveProperty('updatedAt');
    });

    it('should validate category on update', async () => {
      const response = await request(app.server)
        .put(`/api/v1/materials/${materialId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ category: 'InvalidCategory' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent material', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .put(`/api/v1/materials/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Name' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/materials/:id', () => {
    let materialId: string;

    beforeEach(async () => {
      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Delete Test Material',
          category: 'Estrutural',
          quantity: 5,
          unit: 'kg',
          unitPrice: 10.00,
          supplier: 'Delete Supplier',
        });

      materialId = response.body.data.id;
    });

    it('should delete material successfully', async () => {
      const response = await request(app.server)
        .delete(`/api/v1/materials/${materialId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify material is deleted
      await request(app.server)
        .get(`/api/v1/materials/${materialId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 for non-existent material', async () => {
      const fakeId = '12345678-1234-1234-1234-123456789012';
      
      const response = await request(app.server)
        .delete(`/api/v1/materials/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/materials/ocr-process', () => {
    it('should process receipt image with OCR', async () => {
      const mockImage = Buffer.from('fake-image-data').toString('base64');
      
      const response = await request(app.server)
        .post('/api/v1/materials/ocr-process')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          imageData: `data:image/jpeg;base64,${mockImage}`,
          projectId: projectId,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('extractedText');
      expect(response.body.data).toHaveProperty('materials');
      expect(Array.isArray(response.body.data.materials)).toBe(true);
      
      if (response.body.data.materials.length > 0) {
        const material = response.body.data.materials[0];
        expect(material).toHaveProperty('name');
        expect(material).toHaveProperty('quantity');
        expect(material).toHaveProperty('unitPrice');
        expect(material).toHaveProperty('confidence');
      }
    });

    it('should return validation error for invalid image data', async () => {
      const response = await request(app.server)
        .post('/api/v1/materials/ocr-process')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          imageData: 'invalid-image-data',
          projectId: projectId,
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should require authentication', async () => {
      const response = await request(app.server)
        .post('/api/v1/materials/ocr-process')
        .send({
          imageData: 'data:image/jpeg;base64,fake-data',
          projectId: projectId,
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Material Statistics', () => {
    beforeEach(async () => {
      // Create materials with different categories
      const materials = [
        { name: 'Cimento', category: 'Estrutural', quantity: 50, unitPrice: 30.00 },
        { name: 'Areia', category: 'Agregados', quantity: 100, unitPrice: 25.00 },
        { name: 'Tinta', category: 'Acabamento', quantity: 10, unitPrice: 50.00 },
        { name: 'Tijolo', category: 'Alvenaria', quantity: 200, unitPrice: 1.50 },
      ];

      for (const material of materials) {
        await request(app.server)
          .post(`/api/v1/projects/${projectId}/materials`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            ...material,
            unit: 'unidades',
            supplier: 'Test Supplier',
          });
      }
    });

    it('should return material statistics by category', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials/stats`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('byCategory');
      expect(response.body.data).toHaveProperty('totalCost');
      expect(response.body.data).toHaveProperty('totalItems');
      
      const categories = response.body.data.byCategory;
      expect(categories).toHaveProperty('Estrutural');
      expect(categories).toHaveProperty('Agregados');
      expect(categories).toHaveProperty('Acabamento');
      expect(categories).toHaveProperty('Alvenaria');

      // Verify calculations
      expect(categories.Estrutural.totalCost).toBe(50 * 30.00);
      expect(categories.Agregados.totalCost).toBe(100 * 25.00);
    });

    it('should calculate budget percentage correctly', async () => {
      const response = await request(app.server)
        .get(`/api/v1/projects/${projectId}/materials/stats`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const totalCost = response.body.data.totalCost;
      const budgetPercentage = (totalCost / 250000) * 100; // Project budget is 250000

      expect(response.body.data.budgetUsedPercentage).toBeCloseTo(budgetPercentage, 2);
    });
  });

  describe('Bulk Operations', () => {
    it('should create multiple materials at once', async () => {
      const materials = [
        {
          name: 'Bulk Material 1',
          category: 'Estrutural',
          quantity: 10,
          unit: 'kg',
          unitPrice: 15.00,
          supplier: 'Bulk Supplier',
        },
        {
          name: 'Bulk Material 2',
          category: 'Alvenaria',
          quantity: 20,
          unit: 'unidades',
          unitPrice: 2.50,
          supplier: 'Bulk Supplier',
        },
      ];

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials/bulk`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ materials })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.created).toBe(2);
      expect(Array.isArray(response.body.data.materials)).toBe(true);
      expect(response.body.data.materials).toHaveLength(2);
    });

    it('should handle partial failures in bulk operations', async () => {
      const materials = [
        {
          name: 'Valid Material',
          category: 'Estrutural',
          quantity: 10,
          unit: 'kg',
          unitPrice: 15.00,
          supplier: 'Test Supplier',
        },
        {
          name: 'Invalid Material',
          category: 'InvalidCategory', // Invalid category
          quantity: -5, // Invalid quantity
          unit: 'kg',
          unitPrice: 15.00,
          supplier: 'Test Supplier',
        },
      ];

      const response = await request(app.server)
        .post(`/api/v1/projects/${projectId}/materials/bulk`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ materials })
        .expect(207); // Multi-status

      expect(response.body.success).toBe(true);
      expect(response.body.data.created).toBe(1);
      expect(response.body.data.failed).toBe(1);
      expect(response.body.data.errors).toHaveLength(1);
    });
  });
});