import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

function databasePoolConfig() {
  const rawConnectionString = (process.env.DATABASE_URL || '').trim();
  const validConnectionString = /^postgres(ql)?:\/\//i.test(rawConnectionString)
    ? rawConnectionString
    : '';
  const sqlConfig = {
    host: process.env.SQL_HOST,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : 5432,
  };
  const hasSqlConfig = Boolean(
    sqlConfig.host && sqlConfig.user && sqlConfig.password && sqlConfig.database,
  );

  if (process.env.NODE_ENV === 'production' && !hasSqlConfig && !validConnectionString) {
    throw new Error('Structured SQL_* configuration (or a valid DATABASE_URL) is required in production.');
  }

  const sslEnabled = process.env.DATABASE_SSL === 'true';
  return {
    ...(hasSqlConfig ? sqlConfig : { connectionString: validConnectionString }),
    ...(sslEnabled ? { ssl: { rejectUnauthorized: true } } : {}),
    max: Number.isInteger(Number(process.env.DATABASE_POOL_MAX || 5)) && Number(process.env.DATABASE_POOL_MAX || 5) > 0
      ? Math.min(20, Number(process.env.DATABASE_POOL_MAX || 5))
      : 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    keepAlive: true,
    maxLifetimeSeconds: 1_800,
  };
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool(databasePoolConfig());
    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle PostgreSQL pool client:', err);
    });
  }
  return global._postgresPool;
};

export const pool = createPool();
export const db = drizzle(pool, { schema });

export async function checkDatabase(): Promise<void> {
  await pool.query('SELECT 1');
  const migration = await pool.query<{ id: string }>(
    'SELECT id FROM app_migrations WHERE id = $1 LIMIT 1',
    ['0009_voice_usage_ledger.sql'],
  );
  if (migration.rowCount !== 1) {
    throw new Error('Database migrations are incomplete. Run npm run db:migrate before serving traffic.');
  }
}

export async function closeDatabasePool(): Promise<void> {
  if (global._postgresPool) {
    const activePool = global._postgresPool;
    global._postgresPool = undefined;
    await activePool.end();
  }
}
