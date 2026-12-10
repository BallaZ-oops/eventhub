-- EventHub database schema. Runs on every start; every statement is idempotent.

CREATE TABLE IF NOT EXISTS users (
  id                 SERIAL PRIMARY KEY,
  name               VARCHAR(100) NOT NULL,
  email              VARCHAR(255) NOT NULL UNIQUE,
  password_hash      TEXT         NOT NULL,
  role               VARCHAR(20)  NOT NULL DEFAULT 'user'
                     CHECK (role IN ('user', 'organizer', 'admin')),
  is_verified        BOOLEAN      NOT NULL DEFAULT FALSE,
  verify_token_hash  TEXT,
  verify_expires     TIMESTAMPTZ,
  twofa_enabled      BOOLEAN      NOT NULL DEFAULT FALSE,
  twofa_secret       TEXT,
  token_version      INTEGER      NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  description   TEXT         NOT NULL DEFAULT '',
  category      VARCHAR(30)  NOT NULL DEFAULT 'other',
  location      VARCHAR(255) NOT NULL,
  starts_at     TIMESTAMPTZ  NOT NULL,
  capacity      INTEGER      NOT NULL CHECK (capacity > 0),
  image_url     TEXT,
  organizer_id  INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tickets (
  id             SERIAL PRIMARY KEY,
  code           UUID        NOT NULL UNIQUE,
  event_id       INTEGER     NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id        INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status         VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'used')),
  checked_in_at  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_events_starts_at ON events (starts_at);
CREATE INDEX IF NOT EXISTS idx_events_organizer ON events (organizer_id);
CREATE INDEX IF NOT EXISTS idx_tickets_user     ON tickets (user_id);
