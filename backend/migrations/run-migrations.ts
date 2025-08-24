import fs from 'fs/promises';
import path from 'path';
import { Pool } from 'pg';
import { config } from '../src/config/environment';
import { logger } from '../src/utils/logger';

// Migration runner for Construkto database
class MigrationRunner {
  private pool: Pool;
  private migrationsDir: string;

  constructor() {
    this.pool = new Pool({
      host: config.database.host,
      port: config.database.port,
      database: config.database.name,
      user: config.database.user,
      password: config.database.password,
      ssl: config.database.ssl ? { rejectUnauthorized: false } : false,
    });

    this.migrationsDir = path.join(__dirname, '../migrations');
  }

  async init(): Promise<void> {
    // Create migrations table if it doesn't exist
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMP DEFAULT NOW(),
        checksum VARCHAR(64),
        success BOOLEAN DEFAULT TRUE
      )
    `);
  }

  async getExecutedMigrations(): Promise<Set<string>> {
    const result = await this.pool.query(
      'SELECT filename FROM migrations WHERE success = TRUE ORDER BY id'
    );
    return new Set(result.rows.map(row => row.filename));
  }

  async getMigrationFiles(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.migrationsDir);
      return files
        .filter(file => file.endsWith('.sql'))
        .sort(); // Sort to ensure correct execution order
    } catch (error) {
      logger.error('Error reading migrations directory', error);
      return [];
    }
  }

  async readMigrationFile(filename: string): Promise<string> {
    const filePath = path.join(this.migrationsDir, filename);
    return await fs.readFile(filePath, 'utf-8');
  }

  async calculateChecksum(content: string): Promise<string> {
    const crypto = await import('crypto');
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  async executeMigration(filename: string, content: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      logger.info(`Executing migration: ${filename}`);
      
      // Split the migration into individual statements
      const statements = content
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

      for (const statement of statements) {
        if (statement.trim()) {
          try {
            await client.query(statement);
          } catch (error) {
            logger.error(`Error executing statement in ${filename}:`, {
              error: error.message,
              statement: statement.substring(0, 100) + '...'
            });
            throw error;
          }
        }
      }

      // Record successful migration
      const checksum = await this.calculateChecksum(content);
      await client.query(
        'INSERT INTO migrations (filename, checksum, success) VALUES ($1, $2, $3)',
        [filename, checksum, true]
      );

      await client.query('COMMIT');
      logger.info(`Migration completed successfully: ${filename}`);
      
    } catch (error) {
      await client.query('ROLLBACK');
      
      // Record failed migration
      try {
        const checksum = await this.calculateChecksum(content);
        await client.query(
          'INSERT INTO migrations (filename, checksum, success) VALUES ($1, $2, $3)',
          [filename, checksum, false]
        );
      } catch (recordError) {
        logger.error('Failed to record migration failure', recordError);
      }
      
      throw error;
    } finally {
      client.release();
    }
  }

  async run(): Promise<void> {
    try {
      await this.init();
      
      const executedMigrations = await this.getExecutedMigrations();
      const migrationFiles = await this.getMigrationFiles();

      if (migrationFiles.length === 0) {
        logger.info('No migration files found');
        return;
      }

      const pendingMigrations = migrationFiles.filter(
        filename => !executedMigrations.has(filename)
      );

      if (pendingMigrations.length === 0) {
        logger.info('All migrations are up to date');
        return;
      }

      logger.info(`Found ${pendingMigrations.length} pending migrations`);

      for (const filename of pendingMigrations) {
        try {
          const content = await this.readMigrationFile(filename);
          await this.executeMigration(filename, content);
        } catch (error) {
          logger.error(`Failed to execute migration ${filename}`, error);
          throw error;
        }
      }

      logger.info(`Successfully executed ${pendingMigrations.length} migrations`);

    } catch (error) {
      logger.error('Migration process failed', error);
      throw error;
    }
  }

  async rollback(targetMigration?: string): Promise<void> {
    logger.warn('Rollback functionality not implemented yet');
    // TODO: Implement rollback functionality with down migrations
  }

  async status(): Promise<void> {
    try {
      await this.init();
      
      const executedMigrations = await this.getExecutedMigrations();
      const migrationFiles = await this.getMigrationFiles();

      console.log('\n📊 Migration Status:');
      console.log('===================');
      
      migrationFiles.forEach(filename => {
        const status = executedMigrations.has(filename) ? '✅ Executed' : '⏸️  Pending';
        console.log(`${status} ${filename}`);
      });

      console.log(`\nTotal migrations: ${migrationFiles.length}`);
      console.log(`Executed: ${executedMigrations.size}`);
      console.log(`Pending: ${migrationFiles.length - executedMigrations.size}`);
      
    } catch (error) {
      logger.error('Failed to get migration status', error);
      throw error;
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

// CLI interface
async function main() {
  const command = process.argv[2] || 'run';
  const migrationRunner = new MigrationRunner();

  try {
    switch (command) {
      case 'run':
        await migrationRunner.run();
        break;
      case 'status':
        await migrationRunner.status();
        break;
      case 'rollback':
        await migrationRunner.rollback(process.argv[3]);
        break;
      default:
        console.log('Usage: npm run db:migrate [run|status|rollback]');
        process.exit(1);
    }
  } catch (error) {
    logger.error('Migration command failed', error);
    process.exit(1);
  } finally {
    await migrationRunner.close();
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export default MigrationRunner;