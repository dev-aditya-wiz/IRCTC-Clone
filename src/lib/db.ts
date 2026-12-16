import { Pool } from 'pg';

let pool: Pool | null = null;

export function getDbPool(): Pool | null {
  if (process.env.DATABASE_URL) {
    if (!pool) {
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      });
    }
    return pool;
  }
  return null;
}

export async function queryDb<T = Record<string, unknown>>(
  text: string,
  params?: Array<string | number | boolean | null | Date>
): Promise<T[]> {
  const p = getDbPool();
  if (!p) {
    return [];
  }
  try {
    const res = await p.query(text, params);
    return res.rows;
  } catch (err) {
    console.warn('PostgreSQL Query Warning (falling back to mock data):', err);
    return [];
  }
}
