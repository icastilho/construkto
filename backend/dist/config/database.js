"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.database = exports.dbPool = exports.Database = exports.pool = void 0;
const pg_1 = require("pg");
const environment_1 = require("./environment");
const logger_1 = require("../utils/logger");
// Database connection configuration
const dbConfig = {
    host: environment_1.config.database.host,
    port: environment_1.config.database.port,
    database: environment_1.config.database.name,
    user: environment_1.config.database.user,
    password: environment_1.config.database.password,
    ssl: environment_1.config.database.ssl ? { rejectUnauthorized: false } : false,
    max: environment_1.config.database.maxConnections,
    min: environment_1.config.database.minConnections,
    idleTimeoutMillis: environment_1.config.database.idleTimeout,
    connectionTimeoutMillis: environment_1.config.database.connectionTimeout,
    statement_timeout: 30000,
    query_timeout: 30000,
};
// Create connection pool
exports.pool = new pg_1.Pool(dbConfig);
exports.dbPool = exports.pool;
// Pool event handlers
exports.pool.on('connect', (client) => {
    logger_1.logger.debug('New database client connected', {
        totalCount: exports.pool.totalCount,
        idleCount: exports.pool.idleCount
    });
});
exports.pool.on('error', (err, client) => {
    logger_1.logger.error('Unexpected database connection error', err);
});
exports.pool.on('remove', (client) => {
    logger_1.logger.debug('Database client removed from pool', {
        totalCount: exports.pool.totalCount,
        idleCount: exports.pool.idleCount
    });
});
// Database connection utilities
class Database {
    static async connect() {
        try {
            const client = await exports.pool.connect();
            await client.query('SELECT NOW()');
            client.release();
            logger_1.logger.info('Database connected successfully', {
                host: environment_1.config.database.host,
                database: environment_1.config.database.name
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to connect to database', error);
            throw new Error('Database connection failed');
        }
    }
    static async disconnect() {
        try {
            await exports.pool.end();
            logger_1.logger.info('Database connection pool closed');
        }
        catch (error) {
            logger_1.logger.error('Error closing database connection pool', error);
        }
    }
    static async query(text, params) {
        const start = Date.now();
        try {
            const result = await exports.pool.query(text, params);
            const duration = Date.now() - start;
            logger_1.logger.debug('Database query executed', {
                query: text.substring(0, 100) + '...',
                duration,
                rows: result.rowCount
            });
            return result;
        }
        catch (error) {
            const duration = Date.now() - start;
            logger_1.logger.error('Database query failed', {
                query: text.substring(0, 100) + '...',
                duration,
                error: error.message
            });
            throw error;
        }
    }
    static async transaction(callback) {
        const client = await exports.pool.connect();
        try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    static async healthCheck() {
        try {
            await exports.pool.query('SELECT 1');
            return {
                status: 'healthy',
                details: {
                    connected: true,
                    totalConnections: exports.pool.totalCount,
                    idleConnections: exports.pool.idleCount,
                    waitingCount: exports.pool.waitingCount
                }
            };
        }
        catch (error) {
            logger_1.logger.error('Database health check failed', error);
            return {
                status: 'unhealthy',
                details: {
                    connected: false,
                    totalConnections: exports.pool.totalCount,
                    idleConnections: exports.pool.idleCount,
                    waitingCount: exports.pool.waitingCount
                }
            };
        }
    }
    // Utility method for safe parameter queries
    static buildQuery(baseQuery, conditions) {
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
    static async getStats() {
        try {
            const [queryStats, connections, dbSize] = await Promise.all([
                exports.pool.query(`
          SELECT sum(calls) as total_queries 
          FROM pg_stat_statements 
          WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
        `),
                exports.pool.query(`
          SELECT count(*) as active_connections 
          FROM pg_stat_activity 
          WHERE datname = current_database() AND state = 'active'
        `),
                exports.pool.query(`
          SELECT pg_size_pretty(pg_database_size(current_database())) as size
        `)
            ]);
            return {
                totalQueries: parseInt(queryStats.rows[0]?.total_queries || '0'),
                activeConnections: parseInt(connections.rows[0]?.active_connections || '0'),
                totalConnections: exports.pool.totalCount,
                databaseSize: dbSize.rows[0]?.size || 'Unknown'
            };
        }
        catch (error) {
            logger_1.logger.warn('Could not retrieve database statistics', error);
            return {
                totalQueries: 0,
                activeConnections: 0,
                totalConnections: exports.pool.totalCount,
                databaseSize: 'Unknown'
            };
        }
    }
}
exports.Database = Database;
// Export database instance for convenience
exports.database = Database;
exports.default = Database;
//# sourceMappingURL=database.js.map