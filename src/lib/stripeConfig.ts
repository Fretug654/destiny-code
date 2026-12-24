import Stripe from 'stripe';

export const STRIPE_UNCONFIGURED_MESSAGE =
  '付費解鎖尚未設定完成。免費測算仍可正常使用，請稍後再試或聯絡站方。';

export function getStripeSecretKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return key ? key : null;
}

export function getStripeWebhookSecret(): string | null {
  const key = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  return key ? key : null;
}

export function getStripePriceId(): string | null {
  const key = process.env.STRIPE_PRICE_ID?.trim();
  return key ? key : null;
}

export function isStripeCheckoutConfigured(): boolean {
  return Boolean(
    getStripeSecretKey() &&
      getStripePriceId() &&
      process.env.RECEIPT_SIGNING_SECRET?.trim()
  );
}

export function isStripeWebhookConfigured(): boolean {
  return Boolean(getStripeSecretKey() && getStripeWebhookSecret());
}

export function getStripeClient(): Stripe | null {
  const secret = getStripeSecretKey();
  if (!secret) return null;
  return new Stripe(secret);
}

export function getCheckoutSiteUrl(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  return new URL(request.url).origin;
}
