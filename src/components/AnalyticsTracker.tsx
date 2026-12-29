'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initAnalytics, trackPageView } from '@/lib/analytics';
import { normalizeAnalyticsPath } from '@/lib/analyticsShared';

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    initAnalytics();
    trackPageView(normalizeAnalyticsPath(pathname) ?? '/');
  }, [pathname]);

  return null;
}
