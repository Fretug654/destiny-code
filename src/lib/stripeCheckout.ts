import type Stripe from 'stripe';
import {
  birthInputToMetadata,
  metadataToBirthInput,
  type CheckoutBirthInput,
} from '@/lib/checkoutInput';
import {
  getCheckoutSiteUrl,
  getStripeClient,
  getStripePriceId,
  isStripeCheckoutConfigured,
  STRIPE_UNCONFIGURED_MESSAGE,
} from '@/lib/stripeConfig';
import { signReceiptToken } from '@/lib/receiptToken';

export type CreateCheckoutResult =
  | { ok: true; url: string; sessionId: string }
  | { ok: false; status: number; error: string };

export async function createPremiumCheckoutSession(
  input: CheckoutBirthInput,
  request: Request
): Promise<CreateCheckoutResult> {
  if (!isStripeCheckoutConfigured()) {
    return { ok: false, status: 503, error: STRIPE_UNCONFIGURED_MESSAGE };
  }

  const stripe = getStripeClient();
  const priceId = getStripePriceId();
  if (!stripe || !priceId) {
    return { ok: false, status: 503, error: STRIPE_UNCONFIGURED_MESSAGE };
  }

  const siteUrl = getCheckoutSiteUrl(request);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteUrl}/unlock?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/?checkout=cancelled`,
      locale: 'zh-TW',
      billing_address_collection: 'auto',
      metadata: birthInputToMetadata(input),
      payment_intent_data: {
        metadata: birthInputToMetadata(input),
      },
    });

    if (!session.url) {
      return { ok: false, status: 502, error: '無法建立付款頁面，請稍後再試' };
    }

    return { ok: true, url: session.url, sessionId: session.id };
  } catch (error) {
    console.error('Stripe checkout session failed:', error);
    return { ok: false, status: 502, error: '付款服務暫時無法使用，請稍後再試' };
  }
}

export type PaidSessionResult =
  | {
      ok: true;
      session: Stripe.Checkout.Session;
      token: string;
      input: CheckoutBirthInput;
    }
  | { ok: false; status: number; error: string };

export async function resolvePaidCheckoutSession(
  sessionId: string | null | undefined
): Promise<PaidSessionResult> {
  if (!isStripeCheckoutConfigured()) {
    return { ok: false, status: 503, error: STRIPE_UNCONFIGURED_MESSAGE };
  }
  if (!sessionId || !sessionId.startsWith('cs_')) {
    return { ok: false, status: 400, error: '缺少有效的付款工作階段' };
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return { ok: false, status: 503, error: STRIPE_UNCONFIGURED_MESSAGE };
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.mode !== 'payment') {
      return { ok: false, status: 400, error: '這筆付款不是單次解鎖交易' };
    }
    if (session.payment_status !== 'paid' && session.status !== 'complete') {
      return { ok: false, status: 402, error: '付款尚未完成，請完成付款後再重新整理此頁' };
    }

    const input = metadataToBirthInput(session.metadata ?? undefined);
    if (!input) {
      return { ok: false, status: 422, error: '付款資料缺少命盤計算資訊，請聯絡站方協助' };
    }

    const token = signReceiptToken({ ...input, sid: session.id });
    return { ok: true, session, token, input };
  } catch (error) {
    console.error('Stripe session retrieve failed:', error);
    return { ok: false, status: 502, error: '無法確認付款狀態，請稍後再試' };
  }
}
