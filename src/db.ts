import { Pool, QueryResult, QueryResultRow } from 'pg';
import dotenv from 'dotenv';

// Ensure environment variables from .env are loaded
dotenv.config();

let pool: Pool | null = null;

/**
 * Returns the active PostgreSQL connection pool.
 * Validates that DATABASE_URL is defined before attempting to initialize or connect.
 */
export function getPool(): Pool {
  if (pool) {
    return pool;
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl || databaseUrl.trim() === '') {
    throw new Error(
      'DATABASE_URL environment variable is missing or empty. ' +
      'Please configure DATABASE_URL in your environment or .env file before connecting to PostgreSQL / Neon.'
    );
  }

  // Neon and cloud-hosted Postgres instances generally require SSL connections.
  // Enable SSL by default when DATABASE_URL indicates sslmode or in cloud / production environments.
  const isSslRequired =
    databaseUrl.includes('sslmode=require') ||
    databaseUrl.includes('neon.tech') ||
    process.env.NODE_ENV === 'production';

  pool = new Pool({
    connectionString: databaseUrl,
    ssl: isSslRequired ? { rejectUnauthorized: false } : undefined,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  // Handle unexpected errors on idle pool clients
  pool.on('error', (err: Error) => {
    console.error('Unexpected PostgreSQL pool error on idle client:', err.message);
  });

  return pool;
}

/**
 * Helper function to execute a SQL query using the connection pool.
 * Automatically verifies DATABASE_URL existence and acquires/releases a connection.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const activePool = getPool();
  return activePool.query<T>(text, params);
}

/**
 * Tests connection to the database by acquiring a client and executing a test query.
 * Returns a typed result indicating whether the connection succeeded or failed,
 * with informative details.
 */
export async function testConnection(): Promise<{ success: boolean; message: string; timestamp?: string }> {
  try {
    const activePool = getPool();
    const result = await activePool.query<{ now: string }>('SELECT NOW() as now;');
    return {
      success: true,
      message: 'Successfully connected to PostgreSQL database.',
      timestamp: result.rows[0]?.now,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || 'Failed to connect to PostgreSQL database.',
    };
  }
}

/**
 * Gracefully shuts down the connection pool (e.g. during server shutdown or tests).
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export default {
  getPool,
  query,
  testConnection,
  closePool,
};
