import { SITE_BRAND } from '@/lib/brand';

export function isInAppBrowser(userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent): boolean {
  const ua = userAgent || '';
  return (
    /Instagram/i.test(ua) ||
    /FBAN|FBAV|FB_IAB/i.test(ua) ||
    /Threads|Barcelona/i.test(ua) ||
    /Line\//i.test(ua) ||
    /LIHKG/i.test(ua) ||
    /; wv[;)]/i.test(ua)
  );
}

export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea fallback.
    }
  }

  if (typeof document === 'undefined') return false;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export type ShareResultOutcome = 'shared' | 'copied' | 'preview' | 'cancelled';

export async function shareResult({
  url,
  text,
  blob,
}: {
  url: string;
  text: string;
  blob?: Blob | null;
}): Promise<ShareResultOutcome> {
  const inApp = isInAppBrowser();
  const payload = `${text}\n${url}`;

  if (!inApp && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (blob && typeof navigator.canShare === 'function') {
        const file = new File([blob], 'destiny-code-result.png', { type: 'image/png' });
        const fileShare = { title: SITE_BRAND, text, url, files: [file] };
        if (navigator.canShare(fileShare)) {
          await navigator.share(fileShare);
          return 'shared';
        }
      }

      await navigator.share({ title: SITE_BRAND, text, url });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  if (inApp && blob) {
    return 'preview';
  }

  const copied = await copyText(payload);
  return copied ? 'copied' : 'preview';
}

export function xShareUrl(text: string, url: string): string {
  const params = new URLSearchParams({ text, url });
  return `https://twitter.com/intent/tweet?${params.toString()}`;
}

export function threadsShareUrl(text: string, url: string): string {
  const params = new URLSearchParams({ text: `${text}\n${url}` });
  return `https://www.threads.net/intent/post?${params.toString()}`;
}
