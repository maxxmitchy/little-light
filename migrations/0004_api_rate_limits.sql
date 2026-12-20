CREATE TABLE IF NOT EXISTS api_rate_limits (
  bucket_key text NOT NULL,
  window_epoch bigint NOT NULL,
  request_count integer NOT NULL DEFAULT 0,
  expires_at timestamp NOT NULL,
  PRIMARY KEY (bucket_key, window_epoch)
);
CREATE INDEX IF NOT EXISTS api_rate_limits_expires_idx
  ON api_rate_limits(expires_at);
