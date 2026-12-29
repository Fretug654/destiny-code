/**
 * X / Meta 廣告像素輔助模組
 * 環境變數未設定時完全不作用；像素被廣告阻擋或尚未載入時也不丟出錯誤。
 */

export type AdPixelEventName =
  | 'PageView'
  | 'ViewContent'
  | 'InitiateCheckout'
  | 'Purchase';

export type AdPixelEventParams = {
  eventId?: string;
  value?: number;
  currency?: string;
  contentName?: string;
  contentIds?: string[];
  contentType?: string;
  numItems?: number;
};

type TwqFn = ((...args: unknown[]) => void) & {
  exe?: (...args: unknown[]) => void;
  queue?: unknown[];
  version?: string;
};

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: FbqFn;
};

declare global {
  interface Window {
    twq?: TwqFn;
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

const PIXEL_ID_PATTERN = /^[A-Za-z0-9_-]+$/;
const X_EVENT_ID_PATTERN = /^tw-[A-Za-z0-9]+-[A-Za-z0-9]+$/;
const PIXEL_WAIT_MS = 8000;
const PIXEL_POLL_MS = 50;
const PURCHASE_DEDUP_PREFIX = 'destiny_code_pixel_purchase:';

function sanitizeId(value: string | undefined, pattern: RegExp): string {
  const trimmed = (value ?? '').trim();
  return pattern.test(trimmed) ? trimmed : '';
}

export const X_PIXEL_ID = sanitizeId(process.env.NEXT_PUBLIC_X_PIXEL_ID, PIXEL_ID_PATTERN);
export const META_PIXEL_ID = sanitizeId(process.env.NEXT_PUBLIC_META_PIXEL_ID, PIXEL_ID_PATTERN);

export const X_EVENT_IDS: Record<AdPixelEventName, string> = {
  PageView: sanitizeId(process.env.NEXT_PUBLIC_X_EVENT_PAGE_VIEW, X_EVENT_ID_PATTERN),
  ViewContent: sanitizeId(process.env.NEXT_PUBLIC_X_EVENT_VIEW_CONTENT, X_EVENT_ID_PATTERN),
  InitiateCheckout: sanitizeId(process.env.NEXT_PUBLIC_X_EVENT_INITIATE_CHECKOUT, X_EVENT_ID_PATTERN),
  Purchase: sanitizeId(process.env.NEXT_PUBLIC_X_EVENT_PURCHASE, X_EVENT_ID_PATTERN),
};

export const X_EVENT_FEEDBACK_ID = sanitizeId(
  process.env.NEXT_PUBLIC_X_EVENT_FEEDBACK,
  X_EVENT_ID_PATTERN
);

export function hasAdPixels(): boolean {
  return Boolean(X_PIXEL_ID || META_PIXEL_ID);
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function pixelsAvailable(): boolean {
  if (!isBrowser()) return false;
  if (META_PIXEL_ID && typeof window.fbq !== 'function') return false;
  if (X_PIXEL_ID && typeof window.twq !== 'function') return false;
  return true;
}

const pendingJobs: Array<() => void> = [];
let flushTimer: number | null = null;
let waitStartedAt = 0;
let pixelsTimedOut = false;

function runSilent(job: () => void): void {
  try {
    job();
  } catch {
    // 廣告阻擋或像素例外時略過，避免影響頁面
  }
}

function flushPending(): void {
  if (!pixelsAvailable()) return;
  while (pendingJobs.length > 0) {
    const job = pendingJobs.shift();
    if (job) runSilent(job);
  }
}

function scheduleFlush(): void {
  if (!isBrowser() || flushTimer != null || pixelsTimedOut) return;
  if (waitStartedAt === 0) waitStartedAt = Date.now();

  const tick = () => {
    if (pixelsAvailable()) {
      flushTimer = null;
      flushPending();
      return;
    }
    if (Date.now() - waitStartedAt > PIXEL_WAIT_MS) {
      flushTimer = null;
      pendingJobs.length = 0;
      pixelsTimedOut = true;
      return;
    }
    flushTimer = window.setTimeout(tick, PIXEL_POLL_MS);
  };

  flushTimer = window.setTimeout(tick, PIXEL_POLL_MS);
}

function enqueue(job: () => void): void {
  if (!isBrowser() || !hasAdPixels() || pixelsTimedOut) return;
  if (pixelsAvailable()) {
    runSilent(job);
    return;
  }
  pendingJobs.push(job);
  scheduleFlush();
}

function callFbq(...args: unknown[]): void {
  if (typeof window.fbq === 'function') {
    window.fbq(...args);
  }
}

function callTwq(...args: unknown[]): void {
  if (typeof window.twq === 'function') {
    window.twq(...args);
  }
}

function buildMetaPayload(params?: AdPixelEventParams): Record<string, unknown> | undefined {
  if (!params) return undefined;
  const payload: Record<string, unknown> = {};
  if (typeof params.value === 'number' && Number.isFinite(params.value)) payload.value = params.value;
  if (params.currency) payload.currency = params.currency;
  if (params.contentName) payload.content_name = params.contentName;
  if (params.contentIds?.length) payload.content_ids = params.contentIds;
  if (params.contentType) payload.content_type = params.contentType;
  if (typeof params.numItems === 'number') payload.num_items = params.numItems;
  return Object.keys(payload).length > 0 ? payload : undefined;
}

function buildXPayload(params?: AdPixelEventParams): Record<string, unknown> | undefined {
  if (!params) return undefined;
  const payload: Record<string, unknown> = {};
  if (typeof params.value === 'number' && Number.isFinite(params.value)) payload.value = params.value;
  if (params.currency) payload.currency = params.currency;
  if (params.eventId) payload.conversion_id = params.eventId;
  if (typeof params.numItems === 'number') payload.num_items = params.numItems;
  if (params.contentIds?.length) {
    payload.contents = params.contentIds.map((id) => ({
      content_id: id,
      content_name: params.contentName,
      content_type: params.contentType,
      num_items: params.numItems ?? 1,
      content_price: params.value,
    }));
  } else if (params.contentName) {
    payload.description = params.contentName;
  }
  return Object.keys(payload).length > 0 ? payload : undefined;
}

function trackMeta(event: AdPixelEventName, params?: AdPixelEventParams): void {
  if (!META_PIXEL_ID) return;
  const payload = buildMetaPayload(params);
  if (params?.eventId) {
    callFbq('track', event, payload ?? {}, { eventID: params.eventId });
    return;
  }
  if (payload) {
    callFbq('track', event, payload);
    return;
  }
  callFbq('track', event);
}

function trackX(event: AdPixelEventName, params?: AdPixelEventParams): void {
  if (!X_PIXEL_ID) return;
  const payload = buildXPayload(params);
  const mappedEventId = X_EVENT_IDS[event];
  if (mappedEventId) {
    if (payload) callTwq('event', mappedEventId, payload);
    else callTwq('event', mappedEventId);
    return;
  }
  if (payload) callTwq('track', event, payload);
  else callTwq('track', event);
}

function trackAdEvent(event: AdPixelEventName, params?: AdPixelEventParams): void {
  enqueue(() => {
    trackMeta(event, params);
    trackX(event, params);
  });
}

let lastPageViewKey = '';
let xAutomaticPageViewSent = false;
const firedViewContentIds = new Set<string>();

export function trackPageView(pageKey?: string): void {
  if (!isBrowser() || !hasAdPixels()) return;
  const key = pageKey ?? `${window.location.pathname}${window.location.search}`;

  enqueue(() => {
    if (key === lastPageViewKey) return;
    lastPageViewKey = key;

    const params: AdPixelEventParams = {
      contentName: window.location.pathname,
      eventId: `pageview:${key}`,
    };

    trackMeta('PageView', params);

    if (!X_PIXEL_ID) return;
    if (X_EVENT_IDS.PageView) {
      trackX('PageView', params);
      return;
    }
    // X 基礎像素的 twq('config') 已送出第一次頁面瀏覽；之後的 App Router 轉頁再補送。
    if (!xAutomaticPageViewSent) {
      xAutomaticPageViewSent = true;
      return;
    }
    trackX('PageView', params);
  });
}

export function trackViewContent(params?: AdPixelEventParams): void {
  if (!isBrowser() || !hasAdPixels()) return;
  if (params?.eventId) {
    if (firedViewContentIds.has(params.eventId)) return;
    firedViewContentIds.add(params.eventId);
  }
  trackAdEvent('ViewContent', {
    contentType: 'product',
    contentName: '雙曆命理解碼結果',
    ...params,
  });
}

/** Stripe 訪客結帳開始時呼叫；也可由現有結帳按鈕直接觸發。 */
export function trackInitiateCheckout(params?: AdPixelEventParams): void {
  trackAdEvent('InitiateCheckout', {
    currency: 'TWD',
    numItems: 1,
    contentName: '深度天命報告',
    ...params,
  });
}

function safeSessionGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // 無痕模式或配額不足時略過
  }
}

/** 付款成功或收據頁呼叫；同一 eventId 重新整理不會重複計算。 */
export function trackPurchase(params?: AdPixelEventParams): void {
  if (!isBrowser() || !hasAdPixels()) return;
  const dedupId = params?.eventId || 'purchase';
  const storageKey = `${PURCHASE_DEDUP_PREFIX}${dedupId}`;
  if (safeSessionGet(storageKey) === '1') return;
  safeSessionSet(storageKey, '1');
  trackAdEvent('Purchase', {
    numItems: 1,
    contentName: '深度天命報告',
    ...params,
    value: typeof params?.value === 'number' && Number.isFinite(params.value) ? params.value : 0,
    currency: params?.currency || 'TWD',
  });
}

const PURCHASE_SUCCESS_VALUES = new Set(['success', 'succeeded', 'paid', 'complete', 'completed']);

export function detectPurchaseReturn(
  search: string = isBrowser() ? window.location.search : '',
): AdPixelEventParams | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const purchase = (params.get('purchase') || '').toLowerCase();
  const checkout = (params.get('checkout') || '').toLowerCase();
  const paid = (params.get('paid') || '').toLowerCase();
  const receipt = params.get('receipt') || params.get('receipt_id') || '';
  const sessionId = params.get('session_id') || '';
  const paymentIntent = params.get('payment_intent') || '';

  const flagged =
    PURCHASE_SUCCESS_VALUES.has(purchase) ||
    PURCHASE_SUCCESS_VALUES.has(checkout) ||
    paid === '1' ||
    paid === 'true' ||
    Boolean(receipt) ||
    /^cs_[A-Za-z0-9_]+$/.test(sessionId);

  if (!flagged) return null;

  const valueRaw = params.get('value') || params.get('amount');
  const parsedValue = valueRaw ? Number(valueRaw) : undefined;
  const eventId =
    sessionId ||
    receipt ||
    paymentIntent ||
    `return:${purchase || checkout || paid || 'success'}`;

  return {
    eventId,
    value: parsedValue !== undefined && Number.isFinite(parsedValue) ? parsedValue : undefined,
    currency: params.get('currency') || 'TWD',
  };
}

export function trackPurchaseFromReturnUrl(): void {
  const detected = detectPurchaseReturn();
  if (!detected) return;
  trackPurchase(detected);
}

/** 意見回饋／聯絡我們點擊。僅在事件 ID 已設定且 twq 存在時送出，不含任何個資參數。 */
export function trackFeedbackClick(): void {
  if (!isBrowser() || !X_EVENT_FEEDBACK_ID) return;
  if (typeof window.twq !== 'function') return;
  runSilent(() => {
    callTwq('event', X_EVENT_FEEDBACK_ID, {});
  });
}

export function buildMetaPixelSnippet(pixelId: string): string {
  return `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', ${JSON.stringify(pixelId)});`;
}

export function buildXPixelSnippet(pixelId: string): string {
  return `!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');
twq('config', ${JSON.stringify(pixelId)});`;
}
