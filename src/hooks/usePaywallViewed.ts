'use client';

import { useEffect, useRef } from 'react';
import { trackPaywallViewedOnce } from '@/lib/analytics';

const PAYWALL_VIEW_THRESHOLD = 0.4;

export function usePaywallViewed<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < PAYWALL_VIEW_THRESHOLD) continue;
          trackPaywallViewedOnce();
          observer.disconnect();
          break;
        }
      },
      { threshold: PAYWALL_VIEW_THRESHOLD }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return ref;
}
