CREATE TABLE IF NOT EXISTS consent_withdrawals (
  id serial PRIMARY KEY,
  parent_id integer NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  consent_record_id integer NOT NULL UNIQUE REFERENCES consent_records(id) ON DELETE CASCADE,
  withdrawn_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS consent_withdrawals_parent_idx
  ON consent_withdrawals(parent_id, withdrawn_at DESC);
