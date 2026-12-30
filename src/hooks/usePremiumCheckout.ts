'use client';

import { useMemo, useState } from 'react';
import type { BirthData } from '@/utils/destinyCalculator';
import { PREMIUM_PRICE_DISPLAY, parsePremiumPriceDisplay } from '@/lib/premiumPrice';
import { trackCheckoutStarted } from '@/lib/analytics';
import { trackInitiateCheckout } from '@/lib/adPixels';

export const PREMIUM_PLAN_ID = 'premium_depth';

type CheckoutBirth = Pick<BirthData, 'solarYear' | 'solarMonth' | 'solarDay' | 'birthHour'>;

export function usePremiumCheckout(birthData: CheckoutBirth) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const price = useMemo(() => parsePremiumPriceDisplay(), []);
  const displayPrice = PREMIUM_PRICE_DISPLAY;

  const startCheckout = async () => {
    setIsLoading(true);
    setError(null);
    trackCheckoutStarted(PREMIUM_PLAN_ID);
    trackInitiateCheckout({
      eventId: `checkout-${PREMIUM_PLAN_ID}-${Date.now()}`,
      value: price.value,
      currency: price.currency,
      contentIds: [PREMIUM_PLAN_ID],
      contentName: '雙曆深度解析報告',
    });
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          solarYear: birthData.solarYear,
          solarMonth: birthData.solarMonth,
          solarDay: birthData.solarDay,
          birthHour: birthData.birthHour,
        }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error || '目前無法開始付款，免費測算仍可正常使用。');
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError('目前無法開始付款，免費測算仍可正常使用。');
    } finally {
      setIsLoading(false);
    }
  };

  return { startCheckout, isLoading, error, displayPrice };
}
