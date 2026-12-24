-- Anonymous, non-PII analytics events for 天命密碼.
-- Stores a random client session token, funnel/habit events, optional birth year
-- and derived age bracket, UTM attribution, and lightweight non-PII metadata.
-- Does not store email, name, IP address, full birthday, or other identifiers.

CREATE TABLE IF NOT EXISTS anonymous_analytics_events (
  id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  birth_year INTEGER,
  age_bracket TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT anonymous_analytics_events_session_id_len
    CHECK (char_length(session_id) BETWEEN 8 AND 64),
  CONSTRAINT anonymous_analytics_events_event_name_check
    CHECK (event_name IN (
      'page_view',
      'calculation_completed',
      'section_viewed',
      'tarot_used',
      'yearly_forecast_used',
      'share_clicked',
      'paywall_viewed',
      'checkout_started',
      'purchase_completed'
    )),
  CONSTRAINT anonymous_analytics_events_birth_year_check
    CHECK (birth_year IS NULL OR (birth_year >= 1900 AND birth_year <= 2100)),
  CONSTRAINT anonymous_analytics_events_age_bracket_check
    CHECK (
      age_bracket IS NULL OR age_bracket IN (
        '<18', '18-24', '25-34', '35-44', '45-54', '55+'
      )
    ),
  CONSTRAINT anonymous_analytics_events_utm_source_len
    CHECK (utm_source IS NULL OR char_length(utm_source) <= 80),
  CONSTRAINT anonymous_analytics_events_utm_medium_len
    CHECK (utm_medium IS NULL OR char_length(utm_medium) <= 80),
  CONSTRAINT anonymous_analytics_events_utm_campaign_len
    CHECK (utm_campaign IS NULL OR char_length(utm_campaign) <= 80),
  CONSTRAINT anonymous_analytics_events_path_len
    CHECK (path IS NULL OR char_length(path) <= 200)
);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_created_at
  ON anonymous_analytics_events (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_session_id
  ON anonymous_analytics_events (session_id);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_event_name
  ON anonymous_analytics_events (event_name);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_age_bracket
  ON anonymous_analytics_events (age_bracket);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_utm_source
  ON anonymous_analytics_events (utm_source);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_utm_medium
  ON anonymous_analytics_events (utm_medium);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_utm_campaign
  ON anonymous_analytics_events (utm_campaign);

CREATE INDEX IF NOT EXISTS idx_anon_analytics_event_created
  ON anonymous_analytics_events (event_name, created_at DESC);

CREATE OR REPLACE VIEW anonymous_analytics_event_counts AS
SELECT
  event_name,
  COUNT(*)::bigint AS event_count,
  COUNT(DISTINCT session_id)::bigint AS unique_sessions
FROM anonymous_analytics_events
GROUP BY event_name;

CREATE OR REPLACE VIEW anonymous_analytics_age_brackets AS
SELECT
  COALESCE(age_bracket, 'unknown') AS age_bracket,
  COUNT(*)::bigint AS event_count,
  COUNT(DISTINCT session_id)::bigint AS unique_sessions
FROM anonymous_analytics_events
GROUP BY COALESCE(age_bracket, 'unknown');

CREATE OR REPLACE VIEW anonymous_analytics_utm AS
SELECT
  COALESCE(utm_source, '(direct)') AS utm_source,
  COALESCE(utm_medium, '(none)') AS utm_medium,
  COALESCE(utm_campaign, '(none)') AS utm_campaign,
  COUNT(*)::bigint AS event_count,
  COUNT(DISTINCT session_id)::bigint AS unique_sessions
FROM anonymous_analytics_events
GROUP BY
  COALESCE(utm_source, '(direct)'),
  COALESCE(utm_medium, '(none)'),
  COALESCE(utm_campaign, '(none)');
