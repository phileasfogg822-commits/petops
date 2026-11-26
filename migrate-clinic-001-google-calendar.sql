CREATE TABLE IF NOT EXISTS google_calendar_tokens (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  scope TEXT,
  token_type TEXT,
  expiry_date TIMESTAMP,
  calendar_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS google_calendar_events (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  source_type TEXT NOT NULL,
  source_id TEXT NOT NULL,
  event_id TEXT NOT NULL,
  calendar_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
