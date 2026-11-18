import mysql from 'mysql2/promise';

// Keep one pool per server process. TiDB Cloud Starter public endpoints require TLS.
const globalDb = globalThis as unknown as { mysqlPool?: mysql.Pool };

export const pool = globalDb.mysqlPool ?? mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gameshelf',
  ssl: process.env.DB_SSL === 'true'
    ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    : undefined,
  connectionLimit: process.env.DB_SSL === 'true' ? 1 : 10,
  charset: 'utf8mb4',
  timezone: 'Z',
});

globalDb.mysqlPool = pool;

// Preserve GameShelf's existing prepare/bind/run/all/first/batch interface.
class Statement {
  args: any[] = [];

  constructor(public sql: string) {}

  bind(...args: any[]) {
    this.args = args;
    return this;
  }

  async run() {
    const [result] = await pool.execute(this.sql, this.args);
    return result;
  }

  async all() {
    const [rows] = await pool.execute(this.sql, this.args);
    return { results: rows as any[] };
  }

  async first<T = any>(): Promise<T | null> {
    return (await this.all()).results[0] ?? null;
  }
}

export const db = {
  prepare: (sql: string) => new Statement(sql),

  async batch(statements: Statement[]) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      for (const statement of statements) {
        await connection.execute(statement.sql, statement.args);
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
};

