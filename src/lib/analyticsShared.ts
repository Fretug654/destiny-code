export const ANALYTICS_EVENT_NAMES = [
  'page_view',
  'calculation_completed',
  'section_viewed',
  'tarot_used',
  'yearly_forecast_used',
  'share_clicked',
  'paywall_viewed',
  'checkout_started',
  'purchase_completed',
  'feedback_click',
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENT_NAMES)[number];

export const AGE_BRACKETS = ['<18', '18-24', '25-34', '35-44', '45-54', '55+'] as const;

export type AgeBracket = (typeof AGE_BRACKETS)[number];

export const FUNNEL_EVENT_NAMES = [
  'page_view',
  'calculation_completed',
  'share_clicked',
  'paywall_viewed',
  'checkout_started',
  'purchase_completed',
] as const;

export const HABIT_EVENT_NAMES = [
  'section_viewed',
  'tarot_used',
  'yearly_forecast_used',
  'share_clicked',
] as const;

export const ANALYTICS_METADATA_KEYS = [
  'section',
  'share_channel',
  'device_category',
  'feature',
  'plan_id',
  'placement',
] as const;

export type AnalyticsMetadataKey = (typeof ANALYTICS_METADATA_KEYS)[number];

export type AnalyticsMetadata = Partial<Record<AnalyticsMetadataKey, string>>;

export const DEVICE_CATEGORIES = ['mobile', 'tablet', 'desktop'] as const;

export type DeviceCategory = (typeof DEVICE_CATEGORIES)[number];

export const ANALYTICS_MAX_PATH_LENGTH = 200;

/**
 * Collapse receipt tokens and checkout session ids before analytics storage.
 * `/receipt/<signed token>` becomes `/receipt`; `/unlock?session_id=...` becomes `/unlock`.
 */
export function normalizeAnalyticsPath(raw: string | null | undefined): string | null {
  if (raw == null) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Keep scheme-bearing values intact so validation can reject absolute URLs.
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.startsWith('//')) {
    return trimmed;
  }

  let pathname = trimmed.split('?')[0]?.split('#')[0] ?? '';
  if (!pathname) return null;
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;

  if (pathname === '/receipt' || pathname.startsWith('/receipt/')) {
    return '/receipt';
  }
  if (pathname === '/unlock' || pathname.startsWith('/unlock/')) {
    return '/unlock';
  }

  return pathname;
}
