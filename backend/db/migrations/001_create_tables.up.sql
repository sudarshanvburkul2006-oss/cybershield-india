CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS incidents (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'anonymous',
  title TEXT NOT NULL,
  description TEXT,
  incident_date TIMESTAMPTZ,
  financial_loss DOUBLE PRECISION DEFAULT 0,
  payment_method TEXT,
  transaction_ref TEXT,
  bank_name TEXT,
  suspicious_phone TEXT,
  suspicious_upi TEXT,
  suspicious_url TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS evidence (
  id BIGSERIAL PRIMARY KEY,
  incident_id BIGINT REFERENCES incidents(id),
  user_id TEXT NOT NULL DEFAULT 'anonymous',
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  sha256_hash TEXT NOT NULL,
  file_data TEXT NOT NULL,
  extracted_text TEXT,
  extracted_indicators JSONB DEFAULT '[]',
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS indicators (
  id BIGSERIAL PRIMARY KEY,
  indicator_type TEXT NOT NULL,
  indicator_value TEXT NOT NULL,
  report_count INT NOT NULL DEFAULT 1,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(indicator_type, indicator_value)
);

CREATE TABLE IF NOT EXISTS incident_indicators (
  id BIGSERIAL PRIMARY KEY,
  incident_id BIGINT NOT NULL REFERENCES incidents(id),
  indicator_id BIGINT NOT NULL REFERENCES indicators(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(incident_id, indicator_id)
);

CREATE TABLE IF NOT EXISTS detection_history (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT,
  detection_type TEXT NOT NULL,
  input_text TEXT,
  risk_score INT NOT NULL,
  risk_level TEXT NOT NULL,
  indicators_found JSONB DEFAULT '[]',
  explanation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id BIGINT,
  details TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
