import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

export default async () => {
  console.log('Tearing down test database...');
  
  const db = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: 'postgres',
    user: process.env.DB_USER || 'construkto_user',
    password: process.env.DB_PASSWORD || 'construkto_password',
  });

  try {
    const testDbName = process.env.DB_NAME || 'construkto_test';
    
    // Terminate all connections to test database
    await db.query(`
      SELECT pg_terminate_backend(pid)
      FROM pg_stat_activity
      WHERE datname = $1 AND pid <> pg_backend_pid()
    `, [testDbName]);

    // Drop test database
    await db.query(`DROP DATABASE IF EXISTS ${testDbName}`);
    console.log(`Dropped test database: ${testDbName}`);
    
  } catch (error) {
    console.error('Error tearing down test database:', error);
  } finally {
    await db.end();
  }
};