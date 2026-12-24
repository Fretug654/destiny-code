'use client';

import { useEffect } from 'react';
import { trackPurchaseCompleted } from '@/lib/analytics';
import { trackPurchase } from '@/lib/adPixels';
import { parsePremiumPriceDisplay } from '@/lib/premiumPrice';

const PREMIUM_PLAN_ID = 'premium_depth';
const ANALYTICS_PURCHASE_PREFIX = 'dc_analytics_purchase:';

type PremiumPurchaseTrackerProps = {
  sessionId: string;
};

function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // private mode or quota issues should not block the receipt
  }
}

export default function PremiumPurchaseTracker({ sessionId }: PremiumPurchaseTrackerProps) {
  useEffect(() => {
    if (!sessionId) return;

    const price = parsePremiumPriceDisplay();
    trackPurchase({
      eventId: sessionId,
      value: price.value,
      currency: price.currency,
      contentIds: [PREMIUM_PLAN_ID],
      contentName: '雙曆深度解析報告',
    });

    const analyticsKey = `${ANALYTICS_PURCHASE_PREFIX}${sessionId}`;
    if (readSession(analyticsKey) === '1') return;
    writeSession(analyticsKey, '1');
    trackPurchaseCompleted(PREMIUM_PLAN_ID);
  }, [sessionId]);

  return null;
}
