import {
  normalizeAnalyticsPath,
  type AnalyticsEventName,
  type AnalyticsMetadata,
  type DeviceCategory,
} from '@/lib/analyticsShared';

const SESSION_KEY = 'dc_analytics_sid';
const UTM_KEY = 'dc_analytics_utm';
const BIRTH_YEAR_KEY = 'dc_analytics_birth_year';
const SECTION_KEY_PREFIX = 'dc_analytics_section:';
const PAYWALL_VIEWED_PREFIX = 'dc_analytics_paywall_viewed:';

type UtmFields = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

type TrackOptions = {
  birthYear?: number | null;
  metadata?: AnalyticsMetadata;
  path?: string;
};

function canUseDom(): boolean {
  return typeof window !== 'undefined';
}

function readSession(key: string): string | null {
  if (!canUseDom()) return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): void {
  if (!canUseDom()) return;
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // ignore quota / private mode
  }
}

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getAnalyticsSessionId(): string {
  const existing = readSession(SESSION_KEY);
  if (existing) return existing;
  const created = createSessionId();
  writeSession(SESSION_KEY, created);
  return created;
}

function sanitizeUtmValue(value: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim().slice(0, 80);
  return /^[A-Za-z0-9._~-]{1,80}$/.test(trimmed) ? trimmed : undefined;
}

export function captureUtmParams(): UtmFields {
  if (!canUseDom()) return {};
  const cached = readSession(UTM_KEY);
  if (cached) {
    try {
      return JSON.parse(cached) as UtmFields;
    } catch {
      // recapture below
    }
  }

  const params = new URLSearchParams(window.location.search);
  const utm: UtmFields = {};
  const source = sanitizeUtmValue(params.get('utm_source'));
  const medium = sanitizeUtmValue(params.get('utm_medium'));
  const campaign = sanitizeUtmValue(params.get('utm_campaign'));
  if (source) utm.utm_source = source;
  if (medium) utm.utm_medium = medium;
  if (campaign) utm.utm_campaign = campaign;
  writeSession(UTM_KEY, JSON.stringify(utm));
  return utm;
}

export function rememberBirthYear(birthYear: number): void {
  if (!Number.isInteger(birthYear)) return;
  writeSession(BIRTH_YEAR_KEY, String(birthYear));
}

function readBirthYear(): number | null {
  const raw = readSession(BIRTH_YEAR_KEY);
  if (!raw) return null;
  const year = Number(raw);
  return Number.isInteger(year) ? year : null;
}

export function getDeviceCategory(): DeviceCategory {
  if (!canUseDom()) return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function currentPath(): string {
  if (!canUseDom()) return '/';
  return normalizeAnalyticsPath(window.location.pathname) ?? '/';
}

function sendPayload(payload: Record<string, unknown>): void {
  if (!canUseDom()) return;
  const body = JSON.stringify(payload);
  const url = '/api/analytics/event';

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(url, blob)) return;
    }
  } catch {
    // fall through to fetch
  }

  try {
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {
      // analytics must never block UX
    });
  } catch {
    // ignore
  }
}

export function trackEvent(eventName: AnalyticsEventName, options: TrackOptions = {}): void {
  if (!canUseDom()) return;
  if (window.location.pathname.startsWith('/admin')) return;

  const utm = captureUtmParams();
  const birthYear = options.birthYear ?? readBirthYear();
  const metadata: AnalyticsMetadata = {
    device_category: getDeviceCategory(),
    ...options.metadata,
  };

  sendPayload({
    session_id: getAnalyticsSessionId(),
    event_name: eventName,
    birth_year: birthYear,
    ...utm,
    path: normalizeAnalyticsPath(options.path ?? currentPath()) ?? '/',
    metadata,
  });
}

export function trackPageView(path?: string): void {
  trackEvent('page_view', { path });
}

export function trackCalculationCompleted(birthYear: number): void {
  rememberBirthYear(birthYear);
  trackEvent('calculation_completed', { birthYear });
}

export function trackSectionViewed(section: string): void {
  if (!canUseDom()) return;
  const key = `${SECTION_KEY_PREFIX}${section}`;
  if (readSession(key)) return;
  writeSession(key, '1');
  trackEvent('section_viewed', { metadata: { section } });
}

export function trackTarotUsed(): void {
  trackEvent('tarot_used', { metadata: { feature: 'tarot' } });
}

export function trackYearlyForecastUsed(): void {
  trackEvent('yearly_forecast_used', { metadata: { feature: 'yearly_forecast' } });
}

export function trackShareClicked(channel: string): void {
  const shareChannel = channel.replace(/[^A-Za-z0-9._:-]/g, '').slice(0, 64) || 'unknown';
  trackEvent('share_clicked', { metadata: { share_channel: shareChannel } });
}

export function trackPaywallViewed(): void {
  trackEvent('paywall_viewed', { metadata: { feature: 'paywall' } });
}

/** Fire paywall_viewed at most once per analytics session. */
export function trackPaywallViewedOnce(): void {
  if (!canUseDom()) return;
  const sessionId = getAnalyticsSessionId();
  const key = `${PAYWALL_VIEWED_PREFIX}${sessionId}`;
  if (readSession(key)) return;
  writeSession(key, '1');
  trackPaywallViewed();
}

export function trackCheckoutStarted(planId?: string): void {
  trackEvent('checkout_started', {
    metadata: planId ? { feature: 'checkout', plan_id: planId } : { feature: 'checkout' },
  });
}

export function trackPurchaseCompleted(planId?: string): void {
  trackEvent('purchase_completed', {
    path: currentPath(),
    metadata: planId ? { feature: 'purchase', plan_id: planId } : { feature: 'purchase' },
  });
}

export function trackFeedbackClicked(placement: string): void {
  const safePlacement = placement.replace(/[^A-Za-z0-9._:-]/g, '').slice(0, 64) || 'unknown';
  trackEvent('feedback_click', {
    path: currentPath(),
    metadata: { feature: 'feedback', placement: safePlacement },
  });
}

export function initAnalytics(): void {
  if (!canUseDom()) return;
  getAnalyticsSessionId();
  captureUtmParams();
}
