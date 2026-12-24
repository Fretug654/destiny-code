'use client';

import { useEffect } from 'react';
import { trackSectionViewed, trackYearlyForecastUsed } from '@/lib/analytics';

export default function ResultSectionObserver() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-analytics-section]'));
    if (nodes.length === 0) return;

    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const section = (entry.target as HTMLElement).dataset.analyticsSection;
          if (!section || seen.has(section)) continue;
          seen.add(section);
          trackSectionViewed(section);
          if (section === 'yearly_forecast') {
            trackYearlyForecastUsed();
          }
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.35 }
    );

    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return null;
}
