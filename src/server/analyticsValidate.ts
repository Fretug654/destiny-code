import {
  AGE_BRACKETS,
  ANALYTICS_EVENT_NAMES,
  ANALYTICS_MAX_PATH_LENGTH,
  ANALYTICS_METADATA_KEYS,
  DEVICE_CATEGORIES,
  normalizeAnalyticsPath,
  type AgeBracket,
  type AnalyticsEventName,
  type AnalyticsMetadata,
} from '@/lib/analyticsShared';

export const ANALYTICS_MAX_BODY_BYTES = 4096;
export const ANALYTICS_MIN_BIRTH_YEAR = 1900;

const SESSION_ID_RE =
  /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|[A-Za-z0-9_-]{16,64})$/i;

const UTM_RE = /^[A-Za-z0-9._~-]{1,80}$/;
const PATH_RE = /^\/[A-Za-z0-9._~!$&'()*+,;=:@%/-]{0,199}$/;
const STRIPE_SESSION_ID_RE = /cs_(?:live|test)_[A-Za-z0-9_]+/i;

export function isAnalyticsPathAllowed(path: string): boolean {
  return path.length <= ANALYTICS_MAX_PATH_LENGTH && PATH_RE.test(path);
}

const METADATA_VALUE_RE = /^[A-Za-z0-9._:-]{1,64}$/;

const PII_KEYS = new Set([
  'email',
  'name',
  'full_name',
  'fullName',
  'phone',
  'telephone',
  'ip',
  'ip_address',
  'ipAddress',
  'birthday',
  'birth_date',
  'birthDate',
  'birth_month',
  'birth_day',
  'address',
  'user_id',
  'userId',
]);

export type ValidatedAnalyticsEvent = {
  sessionId: string;
  eventName: AnalyticsEventName;
  birthYear: number | null;
  ageBracket: AgeBracket | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  metadata: AnalyticsMetadata;
  path: string | null;
};

export type ValidationFailure = {
  ok: false;
  error: string;
};

export type ValidationSuccess = {
  ok: true;
  event: ValidatedAnalyticsEvent;
};

export function isAnalyticsEventName(value: unknown): value is AnalyticsEventName {
  return typeof value === 'string' && (ANALYTICS_EVENT_NAMES as readonly string[]).includes(value);
}

export function deriveAgeBracket(
  birthYear: number | null | undefined,
  nowYear: number = new Date().getUTCFullYear()
): AgeBracket | null {
  if (birthYear == null) return null;
  if (!Number.isInteger(birthYear)) return null;
  if (birthYear < ANALYTICS_MIN_BIRTH_YEAR || birthYear > nowYear) return null;

  const age = nowYear - birthYear;
  if (age < 18) return '<18';
  if (age <= 24) return '18-24';
  if (age <= 34) return '25-34';
  if (age <= 44) return '35-44';
  if (age <= 54) return '45-54';
  return '55+';
}

export function isAgeBracket(value: unknown): value is AgeBracket {
  return typeof value === 'string' && (AGE_BRACKETS as readonly string[]).includes(value);
}

function asTrimmedString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseOptionalUtm(value: unknown, field: string): { ok: true; value: string | null } | ValidationFailure {
  if (value == null || value === '') return { ok: true, value: null };
  if (typeof value !== 'string') {
    return { ok: false, error: `${field} must be a string` };
  }
  const trimmed = value.trim();
  if (!trimmed) return { ok: true, value: null };
  if (!UTM_RE.test(trimmed)) {
    return { ok: false, error: `${field} is invalid` };
  }
  return { ok: true, value: trimmed };
}

function parsePath(value: unknown): { ok: true; value: string | null } | ValidationFailure {
  if (value == null || value === '') return { ok: true, value: null };
  if (typeof value !== 'string') {
    return { ok: false, error: 'path must be a string' };
  }
  const pathOnly = normalizeAnalyticsPath(value);
  if (!pathOnly) return { ok: true, value: null };
  if (!isAnalyticsPathAllowed(pathOnly) || STRIPE_SESSION_ID_RE.test(pathOnly)) {
    return { ok: false, error: 'path is invalid' };
  }
  return { ok: true, value: pathOnly };
}

function parseBirthYear(
  value: unknown,
  nowYear: number
): { ok: true; value: number | null } | ValidationFailure {
  if (value == null || value === '') return { ok: true, value: null };
  const numeric = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isInteger(numeric)) {
    return { ok: false, error: 'birth_year must be an integer' };
  }
  if (numeric < ANALYTICS_MIN_BIRTH_YEAR || numeric > nowYear) {
    return { ok: false, error: 'birth_year is out of range' };
  }
  return { ok: true, value: numeric };
}

function parseMetadata(value: unknown): { ok: true; value: AnalyticsMetadata } | ValidationFailure {
  if (value == null) return { ok: true, value: {} };
  if (typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'metadata must be an object' };
  }

  const input = value as Record<string, unknown>;
  const keys = Object.keys(input);
  if (keys.length > 8) {
    return { ok: false, error: 'metadata has too many keys' };
  }

  const metadata: AnalyticsMetadata = {};
  for (const key of keys) {
    if (PII_KEYS.has(key)) {
      return { ok: false, error: 'metadata contains disallowed fields' };
    }
    if (!(ANALYTICS_METADATA_KEYS as readonly string[]).includes(key)) {
      return { ok: false, error: `metadata.${key} is not allowed` };
    }
    const raw = input[key];
    if (raw == null || raw === '') continue;
    if (typeof raw !== 'string' || !METADATA_VALUE_RE.test(raw)) {
      return { ok: false, error: `metadata.${key} is invalid` };
    }
    if (key === 'device_category' && !(DEVICE_CATEGORIES as readonly string[]).includes(raw)) {
      return { ok: false, error: 'metadata.device_category is invalid' };
    }
    metadata[key as keyof AnalyticsMetadata] = raw;
  }

  const encoded = JSON.stringify(metadata);
  if (encoded.length > 1024) {
    return { ok: false, error: 'metadata is too large' };
  }

  return { ok: true, value: metadata };
}

export function validateAnalyticsPayload(
  body: unknown,
  nowYear: number = new Date().getUTCFullYear()
): ValidationSuccess | ValidationFailure {
  if (body == null || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'payload must be an object' };
  }

  const input = body as Record<string, unknown>;
  for (const key of Object.keys(input)) {
    if (PII_KEYS.has(key)) {
      return { ok: false, error: 'payload contains disallowed fields' };
    }
  }

  const sessionId = asTrimmedString(input.session_id ?? input.sessionId);
  if (!sessionId || !SESSION_ID_RE.test(sessionId)) {
    return { ok: false, error: 'session_id is invalid' };
  }

  const eventName = input.event_name ?? input.eventName;
  if (!isAnalyticsEventName(eventName)) {
    return { ok: false, error: 'event_name is not allowed' };
  }

  const birthYearResult = parseBirthYear(input.birth_year ?? input.birthYear, nowYear);
  if (!birthYearResult.ok) return birthYearResult;

  const utmSource = parseOptionalUtm(input.utm_source ?? input.utmSource, 'utm_source');
  if (!utmSource.ok) return utmSource;
  const utmMedium = parseOptionalUtm(input.utm_medium ?? input.utmMedium, 'utm_medium');
  if (!utmMedium.ok) return utmMedium;
  const utmCampaign = parseOptionalUtm(input.utm_campaign ?? input.utmCampaign, 'utm_campaign');
  if (!utmCampaign.ok) return utmCampaign;

  const pathResult = parsePath(input.path);
  if (!pathResult.ok) return pathResult;

  const metadataResult = parseMetadata(input.metadata);
  if (!metadataResult.ok) return metadataResult;

  // Age bracket is always derived on the server from birth_year.
  const ageBracket = deriveAgeBracket(birthYearResult.value, nowYear);

  return {
    ok: true,
    event: {
      sessionId,
      eventName,
      birthYear: birthYearResult.value,
      ageBracket,
      utmSource: utmSource.value,
      utmMedium: utmMedium.value,
      utmCampaign: utmCampaign.value,
      metadata: metadataResult.value,
      path: pathResult.value,
    },
  };
}
