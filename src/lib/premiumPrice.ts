/** Display-only price. Actual Stripe charge is controlled by STRIPE_PRICE_ID. */
export const PREMIUM_PRICE_DISPLAY =
  process.env.NEXT_PUBLIC_PREMIUM_PRICE_DISPLAY?.trim() || 'HK$68';
