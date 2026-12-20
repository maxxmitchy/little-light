import { pool, closeDatabasePool } from './index.ts';

async function runMaintenance(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const expiredSessions = await client.query<{ parent_id: number }>(
      `DELETE FROM conversation_sessions
       WHERE retention_expires_at IS NOT NULL
         AND retention_expires_at <= NOW()
       RETURNING parent_id`,
    );
    const counts = new Map<number, number>();
    for (const row of expiredSessions.rows) {
      counts.set(row.parent_id, (counts.get(row.parent_id) ?? 0) + 1);
    }
    for (const [parentId, count] of counts) {
      await client.query(
        `INSERT INTO data_retention_logs (parent_id, action, target_description)
         VALUES ($1, 'retention_expired', $2)`,
        [parentId, `Automatically deleted ${count} expired conversation summaries.`],
      );
    }

    const expiredRateBuckets = await client.query(
      'DELETE FROM api_rate_limits WHERE expires_at < NOW()',
    );

    await client.query('COMMIT');
    console.log(
      `[Maintenance] Deleted ${expiredSessions.rowCount ?? 0} expired summaries and ${expiredRateBuckets.rowCount ?? 0} expired rate-limit buckets.`,
    );
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

runMaintenance()
  .catch((error) => {
    console.error('[Maintenance] Failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });
