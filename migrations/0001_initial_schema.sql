CREATE TABLE IF NOT EXISTS parents (
  id serial PRIMARY KEY,
  uid text NOT NULL UNIQUE,
  email text NOT NULL,
  display_name text NOT NULL DEFAULT '',
  parent_pin_hash text,
  data_retention_days integer NOT NULL DEFAULT 30,
  store_long_term_memory boolean NOT NULL DEFAULT false,
  push_notifications_enabled boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS consent_records (
  id serial PRIMARY KEY,
  parent_id integer NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  consent_version text NOT NULL DEFAULT '1.0',
  parent_full_name text NOT NULL,
  accepted_audio_processing boolean NOT NULL DEFAULT true,
  accepted_safeguarding_policy boolean NOT NULL DEFAULT true,
  accepted_no_raw_audio_storage boolean NOT NULL DEFAULT true,
  accepted_age_verification boolean NOT NULL DEFAULT true,
  accepted_proactive_engagement boolean NOT NULL DEFAULT true,
  accepted_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS child_profiles (
  id serial PRIMARY KEY,
  parent_id integer NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  nickname text NOT NULL,
  age integer NOT NULL,
  preferred_language text NOT NULL DEFAULT 'en-GB',
  voice_name text NOT NULL DEFAULT 'Zephyr',
  max_session_minutes integer NOT NULL DEFAULT 15,
  allowed_start_hour integer NOT NULL DEFAULT 7,
  allowed_end_hour integer NOT NULL DEFAULT 20,
  learning_focus text NOT NULL DEFAULT 'kindness,honesty,gratitude',
  parent_approved_memory text NOT NULL DEFAULT '',
  enable_proactive_nudges boolean NOT NULL DEFAULT true,
  enable_visual_cards boolean NOT NULL DEFAULT true,
  enable_school_check_ins boolean NOT NULL DEFAULT true,
  enable_sunday_church boolean NOT NULL DEFAULT true,
  current_school_topics text NOT NULL DEFAULT '',
  avatar_accent text NOT NULL DEFAULT 'amber',
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conversation_sessions (
  id serial PRIMARY KEY,
  parent_id integer NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  child_id integer NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active',
  started_at timestamp NOT NULL DEFAULT now(),
  ended_at timestamp,
  duration_seconds integer NOT NULL DEFAULT 0,
  turn_count integer NOT NULL DEFAULT 0,
  story_requested text,
  summary_text text,
  topics_explored text NOT NULL DEFAULT '',
  positive_themes text NOT NULL DEFAULT '',
  suggested_activity text,
  safeguarding_flagged boolean NOT NULL DEFAULT false,
  retention_expires_at timestamp
);

CREATE TABLE IF NOT EXISTS safeguarding_events (
  id serial PRIMARY KEY,
  parent_id integer NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  child_id integer REFERENCES child_profiles(id) ON DELETE SET NULL,
  session_id integer REFERENCES conversation_sessions(id) ON DELETE SET NULL,
  severity text NOT NULL DEFAULT 'medium',
  category text NOT NULL,
  trigger_summary text NOT NULL,
  ai_response_action text NOT NULL,
  caregiver_implicated boolean NOT NULL DEFAULT false,
  escalation_status text NOT NULL DEFAULT 'logged',
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS data_retention_logs (
  id serial PRIMARY KEY,
  parent_id integer NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  action text NOT NULL,
  target_description text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS consent_records_parent_accepted_idx
  ON consent_records(parent_id, accepted_at DESC);
CREATE INDEX IF NOT EXISTS child_profiles_parent_idx
  ON child_profiles(parent_id, created_at);
CREATE INDEX IF NOT EXISTS conversation_sessions_parent_started_idx
  ON conversation_sessions(parent_id, started_at DESC);
CREATE INDEX IF NOT EXISTS conversation_sessions_expiry_idx
  ON conversation_sessions(retention_expires_at);
CREATE INDEX IF NOT EXISTS safeguarding_events_parent_created_idx
  ON safeguarding_events(parent_id, created_at DESC);
CREATE INDEX IF NOT EXISTS data_retention_logs_parent_created_idx
  ON data_retention_logs(parent_id, created_at DESC);
