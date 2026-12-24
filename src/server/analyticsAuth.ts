import { createHash, timingSafeEqual } from 'node:crypto';

export type AdminAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

export function timingSafeEqualString(left: string, right: string): boolean {
  const a = digest(left);
  const b = digest(right);
  return timingSafeEqual(a, b);
}

export function readAdminSecretFromHeaders(headers: Headers): string | null {
  const headerSecret = headers.get('x-admin-secret')?.trim();
  if (headerSecret) return headerSecret;

  const authorization = headers.get('authorization')?.trim();
  if (!authorization) return null;
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export function authorizeAdminRequest(
  headers: Headers,
  configuredSecret: string | undefined = process.env.ADMIN_ANALYTICS_SECRET,
  databaseUrl: string | undefined = process.env.DATABASE_URL
): AdminAuthResult {
  const secret = configuredSecret?.trim();
  if (!secret) {
    return { ok: false, status: 503, error: 'admin analytics is not configured' };
  }

  const provided = readAdminSecretFromHeaders(headers);
  if (!provided || !timingSafeEqualString(provided, secret)) {
    return { ok: false, status: 401, error: 'unauthorized' };
  }

  if (!databaseUrl?.trim()) {
    return { ok: false, status: 503, error: 'analytics database is not configured' };
  }

  return { ok: true };
}

export function isAnalyticsDatabaseConfigured(
  databaseUrl: string | undefined = process.env.DATABASE_URL
): boolean {
  return Boolean(databaseUrl?.trim());
}
