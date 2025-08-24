import request from 'supertest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { testDb } from './setup';

describe('Authentication API', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/auth/register', () => {
    const validUser = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      fullName: 'Test User',
    };

    it('should register a new user successfully', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/register')
        .send(validUser)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data.user.email).toBe(validUser.email);
      expect(response.body.data.user.fullName).toBe(validUser.fullName);
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should return validation error for invalid email', async () => {
      const invalidUser = { ...validUser, email: 'invalid-email' };
      
      const response = await request(app.server)
        .post('/api/v1/auth/register')
        .send(invalidUser)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('email');
    });

    it('should return validation error for weak password', async () => {
      const invalidUser = { ...validUser, password: '123' };
      
      const response = await request(app.server)
        .post('/api/v1/auth/register')
        .send(invalidUser)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('password');
    });

    it('should return error for duplicate email', async () => {
      // Register user first time
      await request(app.server)
        .post('/api/v1/auth/register')
        .send(validUser)
        .expect(201);

      // Try to register same email again
      const response = await request(app.server)
        .post('/api/v1/auth/register')
        .send(validUser)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already exists');
    });

    it('should return validation error for missing fields', async () => {
      const incompleteUser = { email: 'test2@example.com' };
      
      const response = await request(app.server)
        .post('/api/v1/auth/register')
        .send(incompleteUser)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    const testUser = {
      email: 'login@example.com',
      password: 'TestPassword123!',
      fullName: 'Login Test User',
    };

    beforeEach(async () => {
      // Register user for login tests
      await request(app.server)
        .post('/api/v1/auth/register')
        .send(testUser);
    });

    it('should login successfully with valid credentials', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data.user.email).toBe(testUser.email);
    });

    it('should return error for invalid email', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: testUser.password,
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid credentials');
    });

    it('should return error for invalid password', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid credentials');
    });

    it('should return validation error for missing fields', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({ email: testUser.email })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    let refreshToken: string;

    beforeEach(async () => {
      const registerResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send({
          email: 'refresh@example.com',
          password: 'TestPassword123!',
          fullName: 'Refresh Test User',
        });

      refreshToken = registerResponse.body.data.refreshToken;
    });

    it('should refresh token successfully', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('refreshToken');
    });

    it('should return error for invalid refresh token', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid refresh token');
    });

    it('should return validation error for missing refresh token', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let authToken: string;
    const testUser = {
      email: 'me@example.com',
      password: 'TestPassword123!',
      fullName: 'Me Test User',
    };

    beforeEach(async () => {
      const registerResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send(testUser);

      authToken = registerResponse.body.data.token;
    });

    it('should return current user with valid token', async () => {
      const response = await request(app.server)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(testUser.email);
      expect(response.body.data.fullName).toBe(testUser.fullName);
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should return error without authorization header', async () => {
      const response = await request(app.server)
        .get('/api/v1/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Authorization header is required');
    });

    it('should return error with invalid token', async () => {
      const response = await request(app.server)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid token');
    });

    it('should return error with malformed authorization header', async () => {
      const response = await request(app.server)
        .get('/api/v1/auth/me')
        .set('Authorization', 'InvalidFormat token')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/auth/profile', () => {
    let authToken: string;
    const testUser = {
      email: 'profile@example.com',
      password: 'TestPassword123!',
      fullName: 'Profile Test User',
    };

    beforeEach(async () => {
      const registerResponse = await request(app.server)
        .post('/api/v1/auth/register')
        .send(testUser);

      authToken = registerResponse.body.data.token;
    });

    it('should update profile successfully', async () => {
      const updatedData = {
        fullName: 'Updated Test User',
        phone: '+5511999999999',
        companyName: 'Test Construction Co.',
      };

      const response = await request(app.server)
        .put('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updatedData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.fullName).toBe(updatedData.fullName);
      expect(response.body.data.phone).toBe(updatedData.phone);
      expect(response.body.data.companyName).toBe(updatedData.companyName);
    });

    it('should return validation error for invalid phone format', async () => {
      const invalidData = {
        phone: 'invalid-phone',
      };

      const response = await request(app.server)
        .put('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('phone');
    });

    it('should require authentication', async () => {
      const response = await request(app.server)
        .put('/api/v1/auth/profile')
        .send({ fullName: 'Updated Name' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Password Security', () => {
    it('should hash passwords securely', async () => {
      const testUser = {
        email: 'security@example.com',
        password: 'TestPassword123!',
        fullName: 'Security Test User',
      };

      await request(app.server)
        .post('/api/v1/auth/register')
        .send(testUser);

      // Check that password is hashed in database
      const result = await testDb.query(
        'SELECT password_hash FROM users WHERE email = $1',
        [testUser.email]
      );

      expect(result.rows[0].password_hash).not.toBe(testUser.password);
      expect(result.rows[0].password_hash).toMatch(/^\$2[ab]\$10\$/); // bcrypt format
    });

    it('should validate password strength requirements', async () => {
      const weakPasswords = [
        'short',
        'alllowercase',
        'ALLUPPERCASE',
        '12345678',
        'NoNumbers!',
        'nospecialchars123',
      ];

      for (const password of weakPasswords) {
        const response = await request(app.server)
          .post('/api/v1/auth/register')
          .send({
            email: `test${Date.now()}@example.com`,
            password,
            fullName: 'Test User',
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      }
    });
  });

  describe('Rate Limiting', () => {
    it('should apply rate limiting to login attempts', async () => {
      const loginData = {
        email: 'ratelimit@example.com',
        password: 'wrongpassword',
      };

      // Create user first
      await request(app.server)
        .post('/api/v1/auth/register')
        .send({
          ...loginData,
          password: 'TestPassword123!',
          fullName: 'Rate Limit Test',
        });

      // Make multiple failed login attempts
      const promises = Array(10).fill(null).map(() =>
        request(app.server)
          .post('/api/v1/auth/login')
          .send(loginData)
      );

      const responses = await Promise.all(promises);
      
      // Some requests should be rate limited (429 status)
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    }, 15000);
  });
});