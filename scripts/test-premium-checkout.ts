import Stripe from 'stripe';
import { parseCheckoutBirthInput, metadataToBirthInput, birthInputToMetadata } from '../src/lib/checkoutInput';
import { signReceiptToken, verifyReceiptToken } from '../src/lib/receiptToken';
import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { buildPremiumDepthReport, premiumReportToMarkdown } from '../src/lib/premiumReport';
import {
  constructStripeWebhookEvent,
  processStripeWebhookEvent,
  resetWebhookIdempotencyForTests,
} from '../src/lib/stripeWebhook';
import { isStripeCheckoutConfigured } from '../src/lib/stripeConfig';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function withEnv(vars: Record<string, string | undefined>, fn: () => void): void {
  const previous: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(vars)) {
    previous[key] = process.env[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  try {
    fn();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

function testBirthInput(): void {
  const ok = parseCheckoutBirthInput({
    solarYear: 1990,
    solarMonth: 5,
    solarDay: 15,
    birthHour: 12,
  });
  assert(ok.ok, 'valid birth input');
  if (ok.ok) {
    const metadata = birthInputToMetadata(ok.value);
    const roundTrip = metadataToBirthInput(metadata);
    assert(roundTrip?.solarDay === 15, 'metadata round trip');
  }

  assert(!parseCheckoutBirthInput({}).ok, 'missing fields rejected');
  assert(!parseCheckoutBirthInput({ solarYear: 1990, solarMonth: 2, solarDay: 30 }).ok, 'invalid day rejected');
  assert(!parseCheckoutBirthInput({ solarYear: 1990, solarMonth: 5, solarDay: 15, birthHour: 24 }).ok, 'invalid hour rejected');
  console.log('birth input checks passed');
}

function testReceiptToken(): void {
  withEnv({ RECEIPT_SIGNING_SECRET: 'test-receipt-secret' }, () => {
    const token = signReceiptToken({
      sid: 'cs_test_123',
      solarYear: 1990,
      solarMonth: 5,
      solarDay: 15,
      birthHour: 8,
      iat: 1_700_000_000,
    });
    const verified = verifyReceiptToken(token);
    assert(verified.ok, 'token verifies');
    if (verified.ok) {
      assert(verified.payload.solarYear === 1990, 'year preserved');
      assert(verified.payload.birthHour === 8, 'hour preserved');
      assert(verified.payload.sid === 'cs_test_123', 'session preserved');
    }

    const tampered = `${token.slice(0, -2)}aa`;
    assert(!verifyReceiptToken(tampered).ok, 'tampered token rejected');
    assert(!verifyReceiptToken('not-a-token').ok, 'malformed token rejected');
  });

  withEnv({ RECEIPT_SIGNING_SECRET: undefined }, () => {
    const missing = verifyReceiptToken('abc.def');
    assert(!missing.ok, 'missing secret fails closed');
  });

  console.log('receipt token checks passed');
}

function testPremiumReport(): void {
  const result = calculateDualDestiny(new Date(1990, 4, 15, 12), 12);
  const report = buildPremiumDepthReport(result);
  assert(report.conflict.title === '你的內外衝突劇本', 'conflict title');
  assert(report.love.title === '感情深度解析', 'love title');
  assert(report.career.title === '事業發展解析', 'career title');
  assert(report.wealth.title === '財運格局解析', 'wealth title');
  assert(report.yearly2027.title === '2027 逐月流年深度解析', 'yearly title');
  assert(report.conflict.body.length >= 4, 'conflict body');
  assert(report.love.body.length >= 4, 'love body');
  assert(report.yearly2027.months.length === 12, '12 months');
  const markdown = premiumReportToMarkdown(report, result.birthData);
  assert(markdown.includes('你的內外衝突劇本'), 'markdown includes conflict chapter');
  assert(markdown.indexOf('你的內外衝突劇本') < markdown.indexOf('感情深度解析'), 'conflict chapter comes first');
  assert(markdown.includes('感情深度解析'), 'markdown includes love');
  assert(markdown.includes('2027 逐月流年深度解析'), 'markdown includes 2027');
  console.log('premium report checks passed');
}

function testWebhook(): void {
  resetWebhookIdempotencyForTests();

  withEnv(
    {
      STRIPE_SECRET_KEY: undefined,
      STRIPE_WEBHOOK_SECRET: undefined,
    },
    () => {
      const missing = constructStripeWebhookEvent('{}', 'sig');
      assert(!missing.ok && missing.status === 503, 'unconfigured webhook returns 503');
    }
  );

  const secret = 'whsec_test_secret';
  withEnv(
    {
      STRIPE_SECRET_KEY: 'sk_test_dummy',
      STRIPE_WEBHOOK_SECRET: secret,
    },
    () => {
      const missingSig = constructStripeWebhookEvent('{}', null);
      assert(!missingSig.ok && missingSig.status === 400, 'missing signature rejected');

      const payload = JSON.stringify({
        id: 'evt_test_1',
        object: 'event',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_test_paid',
            object: 'checkout.session',
            mode: 'payment',
            payment_status: 'paid',
            metadata: {
              solarYear: '1990',
              solarMonth: '5',
              solarDay: '15',
            },
          },
        },
      });

      const stripe = new Stripe('sk_test_dummy');
      const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
      const constructed = constructStripeWebhookEvent(payload, header);
      assert(constructed.ok, 'valid signature accepted');
      if (!constructed.ok) return;

      const first = processStripeWebhookEvent(constructed.event);
      assert(first.status === 200, 'first webhook ok');
      assert(first.body.unlocked === true, 'paid session unlocked');

      const second = processStripeWebhookEvent(constructed.event);
      assert(second.status === 200, 'duplicate webhook ok');
      assert(second.body.duplicate === true, 'duplicate is idempotent');

      const ignoredPayload = JSON.stringify({
        id: 'evt_test_ignored',
        object: 'event',
        type: 'ping',
        data: { object: {} },
      });
      const ignoredHeader = stripe.webhooks.generateTestHeaderString({
        payload: ignoredPayload,
        secret,
      });
      const ignoredEvent = constructStripeWebhookEvent(ignoredPayload, ignoredHeader);
      assert(ignoredEvent.ok, 'ignored event signature');
      if (ignoredEvent.ok) {
        const ignored = processStripeWebhookEvent(ignoredEvent.event);
        assert(ignored.body.ignored === true, 'non-checkout events ignored');
      }

      const bad = constructStripeWebhookEvent(payload, 't=1,v1=deadbeef');
      assert(!bad.ok && bad.status === 400, 'invalid signature rejected');
    }
  );

  console.log('webhook checks passed');
}

function testCheckoutConfig(): void {
  withEnv(
    {
      STRIPE_SECRET_KEY: undefined,
      STRIPE_PRICE_ID: undefined,
      RECEIPT_SIGNING_SECRET: undefined,
    },
    () => {
      assert(!isStripeCheckoutConfigured(), 'checkout unconfigured without env');
    }
  );
  console.log('checkout config checks passed');
}

testBirthInput();
testReceiptToken();
testPremiumReport();
testWebhook();
testCheckoutConfig();
console.log('All premium checkout tests passed!');
