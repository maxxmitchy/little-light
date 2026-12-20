CREATE TABLE IF NOT EXISTS voice_usage_ledger (
  id serial PRIMARY KEY,
  parent_id integer NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  session_id integer NOT NULL UNIQUE,
  started_at timestamp NOT NULL,
  ended_at timestamp NOT NULL,
  duration_seconds integer NOT NULL CHECK (duration_seconds >= 0),
  recorded_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS voice_usage_ledger_parent_started_idx
  ON voice_usage_ledger(parent_id, started_at DESC);

INSERT INTO voice_usage_ledger (parent_id, session_id, started_at, ended_at, duration_seconds)
SELECT
  parent_id,
  id,
  started_at,
  COALESCE(ended_at, NOW()),
  GREATEST(
    duration_seconds,
    LEAST(3600, EXTRACT(EPOCH FROM (COALESCE(ended_at, NOW()) - started_at))::integer)
  )
FROM conversation_sessions
WHERE status <> 'active'
  AND started_at >= NOW() - INTERVAL '90 days'
ON CONFLICT (session_id) DO NOTHING;
