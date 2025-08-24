import { Pool } from 'pg';
export declare const pool: Pool;
export declare class Database {
    static connect(): Promise<void>;
    static disconnect(): Promise<void>;
    static query(text: string, params?: any[]): Promise<any>;
    static transaction<T>(callback: (client: any) => Promise<T>): Promise<T>;
    static healthCheck(): Promise<{
        status: 'healthy' | 'unhealthy';
        details: {
            connected: boolean;
            totalConnections: number;
            idleConnections: number;
            waitingCount: number;
        };
    }>;
    static buildQuery(baseQuery: string, conditions: Array<{
        field: string;
        value: any;
        operator?: string;
    }>): {
        text: string;
        values: any[];
    };
    static getStats(): Promise<{
        totalQueries: number;
        activeConnections: number;
        totalConnections: number;
        databaseSize: string;
    }>;
}
export { pool as dbPool };
export declare const database: typeof Database;
export default Database;
//# sourceMappingURL=database.d.ts.map