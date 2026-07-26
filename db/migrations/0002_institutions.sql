CREATE TABLE IF NOT EXISTS prepsetu_institutions (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  annual_student_limit INTEGER NOT NULL CHECK (annual_student_limit > 0),
  per_student_mock_limit INTEGER NOT NULL CHECK (per_student_mock_limit > 0),
  access_code_hash TEXT NOT NULL,
  access_expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- migrate:split
CREATE INDEX IF NOT EXISTS prepsetu_institutions_status_idx
ON prepsetu_institutions (status, created_at DESC);
-- migrate:split
CREATE TABLE IF NOT EXISTS prepsetu_pilot_requests (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  contact_name TEXT NOT NULL,
  college_name TEXT NOT NULL,
  designation TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  batch_size INTEGER NOT NULL CHECK (batch_size > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  institution_id TEXT REFERENCES prepsetu_institutions(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- migrate:split
CREATE INDEX IF NOT EXISTS prepsetu_pilot_requests_status_created_idx
ON prepsetu_pilot_requests (status, created_at DESC);
-- migrate:split
CREATE TABLE IF NOT EXISTS prepsetu_institution_students (
  institution_id TEXT NOT NULL REFERENCES prepsetu_institutions(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  user_id TEXT REFERENCES prepsetu_users(id) ON DELETE SET NULL,
  invite_token_hash TEXT NOT NULL UNIQUE,
  invite_expires_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'joined', 'removed')),
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  joined_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (institution_id, email)
);
-- migrate:split
CREATE UNIQUE INDEX IF NOT EXISTS prepsetu_institution_students_user_idx
ON prepsetu_institution_students (user_id)
WHERE user_id IS NOT NULL AND status = 'joined';
-- migrate:split
CREATE INDEX IF NOT EXISTS prepsetu_institution_students_institution_status_idx
ON prepsetu_institution_students (institution_id, status, invited_at DESC);
-- migrate:split
ALTER TABLE prepsetu_mock_attempts
ADD COLUMN IF NOT EXISTS institution_id TEXT REFERENCES prepsetu_institutions(id) ON DELETE SET NULL;
-- migrate:split
ALTER TABLE prepsetu_mock_attempts
DROP CONSTRAINT IF EXISTS prepsetu_mock_attempts_access_source_check;
-- migrate:split
ALTER TABLE prepsetu_mock_attempts
ADD CONSTRAINT prepsetu_mock_attempts_access_source_check
CHECK (access_source IN ('diagnostic', 'paid', 'institution'));
-- migrate:split
CREATE INDEX IF NOT EXISTS prepsetu_mock_attempts_institution_idx
ON prepsetu_mock_attempts (institution_id, user_id, started_at DESC);
