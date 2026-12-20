import { pool, closeDatabasePool } from './index.ts';
import { adminAuth } from '../lib/firebase-admin.ts';
import {
  completeAccountDeletionRequest,
  listPendingAccountDeletionRequests,
} from './repository.ts';

async function runMaintenance(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO voice_usage_ledger (parent_id, session_id, started_at, ended_at, duration_seconds)
       SELECT
         parent_id,
         id,
         started_at,
         COALESCE(ended_at, NOW()),
         CASE
           WHEN status = 'active' THEN LEAST(3600, GREATEST(0, EXTRACT(EPOCH FROM (NOW() - started_at))::integer))
           ELSE GREATEST(duration_seconds, LEAST(3600, GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(ended_at, NOW()) - started_at))::integer)))
         END
       FROM conversation_sessions
       WHERE started_at >= NOW() - INTERVAL '90 days'
         AND (status <> 'active' OR (retention_expires_at IS NOT NULL AND retention_expires_at <= NOW()))
       ON CONFLICT (session_id) DO NOTHING`,
    );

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

    const abandonedSessions = await client.query(
      `UPDATE conversation_sessions
       SET status = 'abandoned',
           ended_at = NOW(),
           duration_seconds = LEAST(3600, GREATEST(duration_seconds, EXTRACT(EPOCH FROM (NOW() - started_at))::integer)),
           summary_text = 'Session ended after an unexpected service interruption.'
       WHERE status = 'active'
         AND started_at < NOW() - INTERVAL '2 hours'`,
    );

    await client.query(
      `INSERT INTO voice_usage_ledger (parent_id, session_id, started_at, ended_at, duration_seconds)
       SELECT parent_id, id, started_at, COALESCE(ended_at, NOW()),
         GREATEST(duration_seconds, LEAST(3600, GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(ended_at, NOW()) - started_at))::integer)))
       FROM conversation_sessions
       WHERE status <> 'active'
         AND started_at >= NOW() - INTERVAL '90 days'
       ON CONFLICT (session_id) DO NOTHING`,
    );

    const expiredUsageRows = await client.query(
      `DELETE FROM voice_usage_ledger WHERE started_at < NOW() - INTERVAL '90 days'`,
    );

    const expiredDeletionReceipts = await client.query(
      `DELETE FROM account_deletion_requests
       WHERE status = 'completed'
         AND completed_at < NOW() - INTERVAL '365 days'`,
    );

    const expiredRateBuckets = await client.query(
      'DELETE FROM api_rate_limits WHERE expires_at < NOW()',
    );

    await client.query('COMMIT');

    let completedAccountDeletions = 0;
    const pendingDeletions = await listPendingAccountDeletionRequests();
    for (const request of pendingDeletions) {
      if (!request.uid) continue;
      try {
        await adminAuth.deleteUser(request.uid);
      } catch (error) {
        const code = (error as { code?: string })?.code;
        if (code !== 'auth/user-not-found') {
          console.error('[Maintenance] Account deletion will be retried:', error);
          continue;
        }
      }
      if (await completeAccountDeletionRequest(request.uid)) {
        completedAccountDeletions += 1;
      }
    }

    console.log(
      `[Maintenance] Deleted ${expiredSessions.rowCount ?? 0} expired summaries, closed ${abandonedSessions.rowCount ?? 0} stale sessions, deleted ${expiredRateBuckets.rowCount ?? 0} expired rate-limit buckets, and completed ${completedAccountDeletions} account deletions.`,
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
