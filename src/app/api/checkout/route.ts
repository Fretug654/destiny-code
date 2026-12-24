import { parseCheckoutBirthInput } from '@/lib/checkoutInput';
import { createPremiumCheckoutSession } from '@/lib/stripeCheckout';

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: '請求格式不正確' }, { status: 400 });
  }

  const parsed = parseCheckoutBirthInput(raw);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const result = await createPremiumCheckoutSession(parsed.value, request);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }

  return Response.json({ url: result.url, sessionId: result.sessionId });
}
