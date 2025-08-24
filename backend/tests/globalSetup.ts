import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

export default async () => {
  console.log('Setting up test database...');
  
  const db = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: 'postgres', // Connect to postgres db first
    user: process.env.DB_USER || 'construkto_user',
    password: process.env.DB_PASSWORD || 'construkto_password',
  });

  try {
    // Create test database if it doesn't exist
    const testDbName = process.env.DB_NAME || 'construkto_test';
    
    try {
      await db.query(`CREATE DATABASE ${testDbName}`);
      console.log(`Created test database: ${testDbName}`);
    } catch (error: any) {
      if (error.code !== '42P04') { // Database already exists
        console.error('Error creating test database:', error.message);
      }
    }

    await db.end();

    // Connect to test database and run migrations
    const testDb = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      database: testDbName,
      user: process.env.DB_USER || 'construkto_user',
      password: process.env.DB_PASSWORD || 'construkto_password',
    });

    // Run migration files
    const migrationsPath = path.join(__dirname, '../migrations');
    const migrationFiles = fs.readdirSync(migrationsPath)
      .filter(file => file.endsWith('.sql'))
      .sort();

    for (const file of migrationFiles) {
      const sql = fs.readFileSync(path.join(migrationsPath, file), 'utf-8');
      await testDb.query(sql);
      console.log(`Executed migration: ${file}`);
    }

    await testDb.end();
    console.log('Test database setup complete');
  } catch (error) {
    console.error('Error setting up test database:', error);
    process.exit(1);
  }
};