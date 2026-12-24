import type Stripe from 'stripe';
import { metadataToBirthInput } from '@/lib/checkoutInput';
import {
  getStripeClient,
  getStripeWebhookSecret,
  isStripeWebhookConfigured,
  STRIPE_UNCONFIGURED_MESSAGE,
} from '@/lib/stripeConfig';

const processedEventIds = new Set<string>();
const processedSessionIds = new Set<string>();

export type WebhookHandleResult = {
  status: number;
  body: Record<string, unknown>;
};

export function resetWebhookIdempotencyForTests(): void {
  processedEventIds.clear();
  processedSessionIds.clear();
}

export function constructStripeWebhookEvent(
  rawBody: string,
  signature: string | null
): { ok: true; event: Stripe.Event } | { ok: false; status: number; error: string } {
  if (!isStripeWebhookConfigured()) {
    return { ok: false, status: 503, error: STRIPE_UNCONFIGURED_MESSAGE };
  }
  if (!signature) {
    return { ok: false, status: 400, error: '缺少 stripe-signature' };
  }

  const stripe = getStripeClient();
  const secret = getStripeWebhookSecret();
  if (!stripe || !secret) {
    return { ok: false, status: 503, error: STRIPE_UNCONFIGURED_MESSAGE };
  }

  try {
    const event = stripe.webhooks.constructEvent(rawBody, signature, secret);
    return { ok: true, event };
  } catch (error) {
    console.error('Stripe webhook signature verification failed:', error);
    return { ok: false, status: 400, error: 'Webhook 簽章驗證失敗' };
  }
}

export function processStripeWebhookEvent(event: Stripe.Event): WebhookHandleResult {
  if (processedEventIds.has(event.id)) {
    return {
      status: 200,
      body: { received: true, duplicate: true, eventId: event.id },
    };
  }

  if (event.type !== 'checkout.session.completed') {
    processedEventIds.add(event.id);
    return {
      status: 200,
      body: { received: true, ignored: true, type: event.type },
    };
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (!session?.id) {
    return { status: 400, body: { error: 'Webhook 缺少結帳工作階段' } };
  }

  if (processedSessionIds.has(session.id)) {
    processedEventIds.add(event.id);
    return {
      status: 200,
      body: { received: true, duplicate: true, sessionId: session.id },
    };
  }

  if (session.mode !== 'payment') {
    processedEventIds.add(event.id);
    return {
      status: 200,
      body: { received: true, ignored: true, reason: 'not_one_time_payment' },
    };
  }

  if (session.payment_status && session.payment_status !== 'paid') {
    return {
      status: 200,
      body: { received: true, pending: true, sessionId: session.id },
    };
  }

  const input = metadataToBirthInput(session.metadata ?? undefined);
  if (!input) {
    console.error('checkout.session.completed missing birth metadata', session.id);
    processedEventIds.add(event.id);
    processedSessionIds.add(session.id);
    return {
      status: 200,
      body: { received: true, warning: 'missing_metadata', sessionId: session.id },
    };
  }

  processedEventIds.add(event.id);
  processedSessionIds.add(session.id);

  return {
    status: 200,
    body: {
      received: true,
      unlocked: true,
      sessionId: session.id,
    },
  };
}
