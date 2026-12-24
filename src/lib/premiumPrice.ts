/** Display-only price. Actual Stripe charge is controlled by STRIPE_PRICE_ID. */
export const PREMIUM_PRICE_DISPLAY =
  process.env.NEXT_PUBLIC_PREMIUM_PRICE_DISPLAY?.trim() || 'HK$68';

export function parsePremiumPriceDisplay(display: string = PREMIUM_PRICE_DISPLAY): {
  value?: number;
  currency: string;
} {
  const trimmed = display.trim();
  const amountMatch = trimmed.match(/([0-9]+(?:\.[0-9]+)?)/);
  const value = amountMatch ? Number(amountMatch[1]) : undefined;
  const currency = /^HK\$/i.test(trimmed)
    ? 'HKD'
    : /^NT\$/i.test(trimmed)
      ? 'TWD'
      : /^US\$/i.test(trimmed) || /^\$/.test(trimmed)
        ? 'USD'
        : 'HKD';

  return {
    value: value !== undefined && Number.isFinite(value) ? value : undefined,
    currency,
  };
}
