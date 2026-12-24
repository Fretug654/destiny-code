import { Pool, type PoolConfig } from 'pg';
import type { ValidatedAnalyticsEvent } from '@/server/analyticsValidate';
import {
  FUNNEL_EVENT_NAMES,
  HABIT_EVENT_NAMES,
} from '@/lib/analyticsShared';

let pool: Pool | null = null;

function shouldUseSsl(connectionString: string): boolean {
  try {
    const parsed = new URL(connectionString);
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return false;
    }
    const sslmode = parsed.searchParams.get('sslmode');
    if (sslmode === 'disable') return false;
    return true;
  } catch {
    return true;
  }
}

export function getAnalyticsPool(connectionString = process.env.DATABASE_URL): Pool | null {
  const url = connectionString?.trim();
  if (!url) return null;
  if (!pool) {
    const config: PoolConfig = {
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    };
    if (shouldUseSsl(url)) {
      config.ssl = { rejectUnauthorized: false };
    }
    pool = new Pool(config);
  }
  return pool;
}

export async function insertAnalyticsEvent(event: ValidatedAnalyticsEvent): Promise<boolean> {
  const db = getAnalyticsPool();
  if (!db) return false;

  await db.query(
    `INSERT INTO anonymous_analytics_events (
      session_id, event_name, birth_year, age_bracket,
      utm_source, utm_medium, utm_campaign, metadata, path
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
    [
      event.sessionId,
      event.eventName,
      event.birthYear,
      event.ageBracket,
      event.utmSource,
      event.utmMedium,
      event.utmCampaign,
      JSON.stringify(event.metadata),
      event.path,
    ]
  );
  return true;
}

type CountRow = { key: string | null; event_count: string; unique_sessions: string };

function toCount(value: string | number | null | undefined): number {
  const n = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export type AnalyticsSummary = {
  totals: { events: number; unique_sessions: number };
  age_brackets: Array<{ age_bracket: string; events: number; sessions: number }>;
  utm: {
    sources: Array<{ value: string; events: number; sessions: number }>;
    mediums: Array<{ value: string; events: number; sessions: number }>;
    campaigns: Array<{ value: string; events: number; sessions: number }>;
  };
  funnel: Record<(typeof FUNNEL_EVENT_NAMES)[number], { events: number; sessions: number }>;
  habits: {
    sections_viewed: Array<{ section: string; events: number; sessions: number }>;
    tarot_used: { events: number; sessions: number };
    yearly_forecast_used: { events: number; sessions: number };
    share_clicked: { events: number; sessions: number };
    events: Record<(typeof HABIT_EVENT_NAMES)[number], { events: number; sessions: number }>;
  };
};

async function groupedCounts(sql: string): Promise<CountRow[]> {
  const db = getAnalyticsPool();
  if (!db) return [];
  const result = await db.query<CountRow>(sql);
  return result.rows;
}

function mapBreakdown(rows: CountRow[], fallback: string) {
  return rows.map((row) => ({
    value: row.key?.trim() || fallback,
    events: toCount(row.event_count),
    sessions: toCount(row.unique_sessions),
  }));
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const db = getAnalyticsPool();
  if (!db) {
    throw new Error('analytics database is not configured');
  }

  const totalsResult = await db.query<{ events: string; unique_sessions: string }>(
    `SELECT COUNT(*)::text AS events, COUNT(DISTINCT session_id)::text AS unique_sessions
     FROM anonymous_analytics_events`
  );

  const ageRows = await groupedCounts(
    `SELECT COALESCE(age_bracket, 'unknown') AS key,
            COUNT(*)::text AS event_count,
            COUNT(DISTINCT session_id)::text AS unique_sessions
     FROM anonymous_analytics_events
     GROUP BY COALESCE(age_bracket, 'unknown')
     ORDER BY unique_sessions DESC, event_count DESC`
  );

  const sourceRows = await groupedCounts(
    `SELECT COALESCE(utm_source, '(direct)') AS key,
            COUNT(*)::text AS event_count,
            COUNT(DISTINCT session_id)::text AS unique_sessions
     FROM anonymous_analytics_events
     GROUP BY COALESCE(utm_source, '(direct)')
     ORDER BY unique_sessions DESC, event_count DESC
     LIMIT 20`
  );

  const mediumRows = await groupedCounts(
    `SELECT COALESCE(utm_medium, '(none)') AS key,
            COUNT(*)::text AS event_count,
            COUNT(DISTINCT session_id)::text AS unique_sessions
     FROM anonymous_analytics_events
     GROUP BY COALESCE(utm_medium, '(none)')
     ORDER BY unique_sessions DESC, event_count DESC
     LIMIT 20`
  );

  const campaignRows = await groupedCounts(
    `SELECT COALESCE(utm_campaign, '(none)') AS key,
            COUNT(*)::text AS event_count,
            COUNT(DISTINCT session_id)::text AS unique_sessions
     FROM anonymous_analytics_events
     GROUP BY COALESCE(utm_campaign, '(none)')
     ORDER BY unique_sessions DESC, event_count DESC
     LIMIT 20`
  );

  const eventRows = await groupedCounts(
    `SELECT event_name AS key,
            COUNT(*)::text AS event_count,
            COUNT(DISTINCT session_id)::text AS unique_sessions
     FROM anonymous_analytics_events
     GROUP BY event_name`
  );

  const sectionRows = await groupedCounts(
    `SELECT COALESCE(metadata->>'section', '(unknown)') AS key,
            COUNT(*)::text AS event_count,
            COUNT(DISTINCT session_id)::text AS unique_sessions
     FROM anonymous_analytics_events
     WHERE event_name = 'section_viewed'
     GROUP BY COALESCE(metadata->>'section', '(unknown)')
     ORDER BY unique_sessions DESC, event_count DESC
     LIMIT 20`
  );

  const eventMap = new Map<string, { events: number; sessions: number }>();
  for (const row of eventRows) {
    if (!row.key) continue;
    eventMap.set(row.key, {
      events: toCount(row.event_count),
      sessions: toCount(row.unique_sessions),
    });
  }

  const empty = { events: 0, sessions: 0 };
  const funnel = Object.fromEntries(
    FUNNEL_EVENT_NAMES.map((name) => [name, eventMap.get(name) ?? empty])
  ) as AnalyticsSummary['funnel'];

  const habitEvents = Object.fromEntries(
    HABIT_EVENT_NAMES.map((name) => [name, eventMap.get(name) ?? empty])
  ) as AnalyticsSummary['habits']['events'];

  return {
    totals: {
      events: toCount(totalsResult.rows[0]?.events),
      unique_sessions: toCount(totalsResult.rows[0]?.unique_sessions),
    },
    age_brackets: ageRows.map((row) => ({
      age_bracket: row.key?.trim() || 'unknown',
      events: toCount(row.event_count),
      sessions: toCount(row.unique_sessions),
    })),
    utm: {
      sources: mapBreakdown(sourceRows, '(direct)'),
      mediums: mapBreakdown(mediumRows, '(none)'),
      campaigns: mapBreakdown(campaignRows, '(none)'),
    },
    funnel,
    habits: {
      sections_viewed: sectionRows.map((row) => ({
        section: row.key?.trim() || '(unknown)',
        events: toCount(row.event_count),
        sessions: toCount(row.unique_sessions),
      })),
      tarot_used: eventMap.get('tarot_used') ?? empty,
      yearly_forecast_used: eventMap.get('yearly_forecast_used') ?? empty,
      share_clicked: eventMap.get('share_clicked') ?? empty,
      events: habitEvents,
    },
  };
}

