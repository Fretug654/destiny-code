import {
  constructStripeWebhookEvent,
  processStripeWebhookEvent,
} from '@/lib/stripeWebhook';

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('stripe-signature');
  const constructed = constructStripeWebhookEvent(rawBody, signature);

  if (!constructed.ok) {
    return Response.json({ error: constructed.error }, { status: constructed.status });
  }

  try {
    const result = processStripeWebhookEvent(constructed.event);
    return Response.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Stripe webhook handling failed:', error);
    return Response.json({ error: 'Webhook 處理失敗' }, { status: 500 });
  }
}
