ALTER TABLE parents
  ADD COLUMN IF NOT EXISTS parent_pin_failed_attempts integer NOT NULL DEFAULT 0;
ALTER TABLE parents
  ADD COLUMN IF NOT EXISTS parent_pin_locked_until timestamp;
