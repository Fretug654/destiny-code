'use client';

import { Suspense, useEffect } from 'react';
import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  META_PIXEL_ID,
  X_PIXEL_ID,
  buildMetaPixelSnippet,
  buildXPixelSnippet,
  hasAdPixels,
  trackPageView,
  trackPurchaseFromReturnUrl,
  trackViewContent,
} from '@/lib/adPixels';

function AdPixelTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    if (!hasAdPixels()) return;

    const pageKey = search ? `${pathname}?${search}` : pathname;
    trackPageView(pageKey);
    trackPurchaseFromReturnUrl();

    if (pathname.startsWith('/r/')) {
      const slug = pathname.slice(3);
      if (slug) {
        trackViewContent({
          eventId: `preview-${slug}`,
          contentIds: [slug],
          contentName: '雙曆反差結果預覽',
        });
      }
    }
  }, [pathname, search]);

  return null;
}

export default function AdPixels() {
  if (!hasAdPixels()) return null;

  return (
    <>
      {META_PIXEL_ID ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {buildMetaPixelSnippet(META_PIXEL_ID)}
        </Script>
      ) : null}
      {X_PIXEL_ID ? (
        <Script id="x-pixel" strategy="afterInteractive">
          {buildXPixelSnippet(X_PIXEL_ID)}
        </Script>
      ) : null}
      <Suspense fallback={null}>
        <AdPixelTracker />
      </Suspense>
    </>
  );
}
