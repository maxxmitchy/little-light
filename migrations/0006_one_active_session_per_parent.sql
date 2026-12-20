WITH ranked_active AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY parent_id ORDER BY started_at DESC, id DESC) AS position
  FROM conversation_sessions
  WHERE status = 'active'
)
UPDATE conversation_sessions AS sessions
SET status = 'abandoned',
    ended_at = NOW(),
    duration_seconds = LEAST(3600, GREATEST(sessions.duration_seconds, EXTRACT(EPOCH FROM (NOW() - sessions.started_at))::integer)),
    summary_text = 'Session closed during production safety migration.'
FROM ranked_active
WHERE sessions.id = ranked_active.id AND ranked_active.position > 1;

CREATE UNIQUE INDEX IF NOT EXISTS conversation_sessions_one_active_per_parent_idx
  ON conversation_sessions(parent_id)
  WHERE status = 'active';
