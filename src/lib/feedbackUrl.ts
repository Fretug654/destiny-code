export const FEEDBACK_PLACEMENTS = ['footer', 'terms', 'receipt'] as const;

export type FeedbackPlacement = (typeof FEEDBACK_PLACEMENTS)[number];

export type FeedbackTarget = {
  href: string;
  kind: 'https' | 'mailto';
};

const MAILTO_ADDRESS_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseMailto(raw: string): FeedbackTarget | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'mailto:') return null;
    const address = decodeURIComponent(url.pathname || '').trim();
    if (!MAILTO_ADDRESS_RE.test(address)) return null;
    return { href: raw, kind: 'mailto' };
  } catch {
    return null;
  }
}

function parseHttps(raw: string): FeedbackTarget | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    return { href: url.toString(), kind: 'https' };
  } catch {
    return null;
  }
}

/** Accepts only https:// form URLs or mailto: addresses. Anything else is treated as unset. */
export function parseFeedbackUrl(raw: string | undefined | null): FeedbackTarget | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (/^mailto:/i.test(trimmed)) return parseMailto(trimmed);
  return parseHttps(trimmed);
}

export function getFeedbackTarget(): FeedbackTarget | null {
  return parseFeedbackUrl(process.env.NEXT_PUBLIC_FEEDBACK_URL);
}
