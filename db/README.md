# Database migrations

Anonymous analytics schema for Postgres-compatible databases (Supabase, Neon, Vercel Postgres, or any standard Postgres).

## Apply

```bash
psql "$DATABASE_URL" -f db/migrations/001_anonymous_analytics.sql
psql "$DATABASE_URL" -f db/migrations/002_feedback_click_event.sql
```

Supabase: paste the same SQL into the SQL editor and run it.

## What it creates

- `anonymous_analytics_events` — one row per anonymous event
- Indexes for time, session, event name, age bracket, and UTM fields
- Summary views: `anonymous_analytics_event_counts`, `anonymous_analytics_age_brackets`, `anonymous_analytics_utm`

The table stores a random client session token. It does **not** store email, name, IP address, or a full birthday.

## Required app env vars

See `.env.example`:

- `DATABASE_URL` — Postgres connection string used by the Next.js server
- `ADMIN_ANALYTICS_SECRET` — bearer / `x-admin-secret` token for `/api/admin/analytics/summary` and `/admin/analytics`
