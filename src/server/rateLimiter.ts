import { createHash } from 'node:crypto';
import { pool } from '../db/index.ts';

export async function consumeRateLimit(
  identity: string,
  limit: number,
  windowMs = 60_000,
): Promise<boolean> {
  const windowEpoch = Math.floor(Date.now() / windowMs);
  const bucketKey = createHash('sha256').update(identity).digest('hex');
  const expiresAt = new Date((windowEpoch + 2) * windowMs);
  const result = await pool.query<{ request_count: number }>(
    `INSERT INTO api_rate_limits (bucket_key, window_epoch, request_count, expires_at)
     VALUES ($1, $2, 1, $3)
     ON CONFLICT (bucket_key, window_epoch)
     DO UPDATE SET request_count = api_rate_limits.request_count + 1
     RETURNING request_count`,
    [bucketKey, windowEpoch, expiresAt],
  );
  return Number(result.rows[0]?.request_count ?? limit + 1) <= limit;
}
