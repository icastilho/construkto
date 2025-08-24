import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

// Mock external services for testing
jest.mock('../src/services/cloudStorage', () => ({
  uploadFile: jest.fn().mockResolvedValue({
    publicUrl: 'https://storage.googleapis.com/test-bucket/test-file.jpg',
    filename: 'test-file.jpg',
  }),
  deleteFile: jest.fn().mockResolvedValue(true),
}));

jest.mock('../src/services/ocrService', () => ({
  processImage: jest.fn().mockResolvedValue({
    extractedText: [
      {
        text: 'CIMENTO CP-II-E-32',
        confidence: 0.95,
        boundingBox: { x: 10, y: 120, width: 200, height: 25 },
      },
      {
        text: 'R$ 28,50 CADA - TOTAL: R$ 1.425,00',
        confidence: 0.88,
        boundingBox: { x: 10, y: 145, width: 180, height: 20 },
      },
    ],
    materials: [
      {
        name: 'Cimento CP-II-E-32',
        quantity: 50,
        unit: 'sacos',
        unitPrice: 28.50,
        totalPrice: 1425.00,
        confidence: 0.95,
      },
    ],
  }),
}));

// Database connection for tests
let testDb: Pool;

beforeAll(async () => {
  testDb = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'construkto_test',
    user: process.env.DB_USER || 'construkto_user',
    password: process.env.DB_PASSWORD || 'construkto_password',
  });
});

afterAll(async () => {
  if (testDb) {
    await testDb.end();
  }
});

beforeEach(async () => {
  // Clean up database before each test
  await testDb.query('DELETE FROM progress_photos');
  await testDb.query('DELETE FROM materials');
  await testDb.query('DELETE FROM project_phases');
  await testDb.query('DELETE FROM projects');
  await testDb.query('DELETE FROM weekly_reports');
  await testDb.query('DELETE FROM monthly_reports');
  await testDb.query('DELETE FROM users');
});

export { testDb };