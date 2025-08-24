import { Pool, PoolConfig } from 'pg';
import { config } from './environment';
import { logger } from '../utils/logger';

// Database connection configuration
const dbConfig: PoolConfig = {
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
  ssl: config.database.ssl ? { rejectUnauthorized: false } : false,
  max: config.database.maxConnections,
  min: config.database.minConnections,
  idleTimeoutMillis: config.database.idleTimeout,
  connectionTimeoutMillis: config.database.connectionTimeout,
  statement_timeout: 30000,
  query_timeout: 30000,
};

// Create connection pool
export const pool = new Pool(dbConfig);

// Pool event handlers
pool.on('connect', (client) => {
  logger.debug('New database client connected', { 
    totalCount: pool.totalCount,
    idleCount: pool.idleCount 
  });
});

pool.on('error', (err, client) => {
  logger.error('Unexpected database connection error', err);
});

pool.on('remove', (client) => {
  logger.debug('Database client removed from pool', {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount
  });
});

// Database connection utilities
export class Database {
  static async connect(): Promise<void> {
    try {
      const client = await pool.connect();
      await client.query('SELECT NOW()');
      client.release();
      logger.info('Database connected successfully', {
        host: config.database.host,
        database: config.database.name
      });
    } catch (error) {
      logger.error('Failed to connect to database', error);
      throw new Error('Database connection failed');
    }
  }

  static async disconnect(): Promise<void> {
    try {
      await pool.end();
      logger.info('Database connection pool closed');
    } catch (error) {
      logger.error('Error closing database connection pool', error);
    }
  }

  static async query(text: string, params?: any[]): Promise<any> {
    const start = Date.now();
    try {
      const result = await pool.query(text, params);
      const duration = Date.now() - start;
      
      logger.debug('Database query executed', {
        query: text.substring(0, 100) + '...',
        duration,
        rows: result.rowCount
      });
      
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      logger.error('Database query failed', {
        query: text.substring(0, 100) + '...',
        duration,
        error: error.message
      });
      throw error;
    }
  }

  static async transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async healthCheck(): Promise<{
    status: 'healthy' | 'unhealthy';
    details: {
      connected: boolean;
      totalConnections: number;
      idleConnections: number;
      waitingCount: number;
    }
  }> {
    try {
      await pool.query('SELECT 1');
      
      return {
        status: 'healthy',
        details: {
          connected: true,
          totalConnections: pool.totalCount,
          idleConnections: pool.idleCount,
          waitingCount: pool.waitingCount
        }
      };
    } catch (error) {
      logger.error('Database health check failed', error);
      
      return {
        status: 'unhealthy',
        details: {
          connected: false,
          totalConnections: pool.totalCount,
          idleConnections: pool.idleCount,
          waitingCount: pool.waitingCount
        }
      };
    }
  }

  // Utility method for safe parameter queries
  static buildQuery(
    baseQuery: string, 
    conditions: Array<{ field: string; value: any; operator?: string }>
  ): { text: string; values: any[] } {
    if (!conditions.length) {
      return { text: baseQuery, values: [] };
    }

    const whereClause = conditions
      .map((condition, index) => {
        const operator = condition.operator || '=';
        return `${condition.field} ${operator} $${index + 1}`;
      })
      .join(' AND ');

    const text = `${baseQuery} WHERE ${whereClause}`;
    const values = conditions.map(condition => condition.value);

    return { text, values };
  }

  // Get database statistics
  static async getStats(): Promise<{
    totalQueries: number;
    activeConnections: number;
    totalConnections: number;
    databaseSize: string;
  }> {
    try {
      const [queryStats, connections, dbSize] = await Promise.all([
        pool.query(`
          SELECT sum(calls) as total_queries 
          FROM pg_stat_statements 
          WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
        `),
        pool.query(`
          SELECT count(*) as active_connections 
          FROM pg_stat_activity 
          WHERE datname = current_database() AND state = 'active'
        `),
        pool.query(`
          SELECT pg_size_pretty(pg_database_size(current_database())) as size
        `)
      ]);

      return {
        totalQueries: parseInt(queryStats.rows[0]?.total_queries || '0'),
        activeConnections: parseInt(connections.rows[0]?.active_connections || '0'),
        totalConnections: pool.totalCount,
        databaseSize: dbSize.rows[0]?.size || 'Unknown'
      };
    } catch (error) {
      logger.warn('Could not retrieve database statistics', error);
      return {
        totalQueries: 0,
        activeConnections: 0,
        totalConnections: pool.totalCount,
        databaseSize: 'Unknown'
      };
    }
  }
}

// Export pool for direct access when needed
export { pool as dbPool };

// Export database instance for convenience
export const database = Database;

export default Database;