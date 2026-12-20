CREATE TABLE IF NOT EXISTS account_deletion_requests (
  id serial PRIMARY KEY,
  uid_hash text NOT NULL UNIQUE,
  uid text UNIQUE,
  parent_id integer REFERENCES parents(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  requested_at timestamp NOT NULL DEFAULT now(),
  completed_at timestamp
);
CREATE INDEX IF NOT EXISTS account_deletion_requests_pending_idx
  ON account_deletion_requests(status, requested_at);
