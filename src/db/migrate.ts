import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pool, closeDatabasePool } from './index.ts';

async function migrate(): Promise<void> {
  const migrationsDirectory = path.resolve(process.cwd(), 'migrations');
  const files = (await readdir(migrationsDirectory))
    .filter((file) => /^\d+_[a-z0-9_-]+\.sql$/i.test(file))
    .sort();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_migrations (
      id text PRIMARY KEY,
      applied_at timestamp NOT NULL DEFAULT now()
    )
  `);

  for (const file of files) {
    const alreadyApplied = await pool.query(
      'SELECT id FROM app_migrations WHERE id = $1',
      [file],
    );
    if (alreadyApplied.rowCount) continue;

    const sql = await readFile(path.join(migrationsDirectory, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO app_migrations (id) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`[Migrations] Applied ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

migrate()
  .catch((error) => {
    console.error('[Migrations] Failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });
