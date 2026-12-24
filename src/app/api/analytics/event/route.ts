import { insertAnalyticsEvent } from '@/server/analyticsDb';
import {
  ANALYTICS_MAX_BODY_BYTES,
  validateAnalyticsPayload,
} from '@/server/analyticsValidate';
import { isAnalyticsDatabaseConfigured } from '@/server/analyticsAuth';

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > ANALYTICS_MAX_BODY_BYTES) {
    return Response.json({ ok: false, error: 'payload too large' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : null;
  } catch {
    return Response.json({ ok: false, error: 'invalid json' }, { status: 400 });
  }

  const validated = validateAnalyticsPayload(body);
  if (!validated.ok) {
    return Response.json({ ok: false, error: validated.error }, { status: 400 });
  }

  if (!isAnalyticsDatabaseConfigured()) {
    return Response.json({ ok: true, stored: false }, { status: 202 });
  }

  try {
    const stored = await insertAnalyticsEvent(validated.event);
    if (!stored) {
      return Response.json({ ok: true, stored: false }, { status: 202 });
    }
    return Response.json({ ok: true, stored: true }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: 'unable to store event' }, { status: 500 });
  }
}
