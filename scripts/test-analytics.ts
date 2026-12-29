import {
  ANALYTICS_MAX_PATH_LENGTH,
  normalizeAnalyticsPath,
} from '../src/lib/analyticsShared';
import {
  deriveAgeBracket,
  isAnalyticsPathAllowed,
  validateAnalyticsPayload,
} from '../src/server/analyticsValidate';
import {
  authorizeAdminRequest,
  timingSafeEqualString,
} from '../src/server/analyticsAuth';
import { POST as postEvent } from '../src/app/api/analytics/event/route';
import { GET as getSummary } from '../src/app/api/admin/analytics/summary/route';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, label: string): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${label}: expected ${e}, got ${a}`);
  }
}

const NOW_YEAR = 2026;
const SESSION_ID = '550e8400-e29b-41d4-a716-446655440000';

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    session_id: SESSION_ID,
    event_name: 'page_view',
    path: '/',
    metadata: { device_category: 'mobile' },
    ...overrides,
  };
}

async function runTests(): Promise<void> {
  console.log('Running analytics tests...');

  console.log('\nAge bracket derivation');
  assertEqual(deriveAgeBracket(null, NOW_YEAR), null, 'null birth year');
  assertEqual(deriveAgeBracket(2010, NOW_YEAR), '<18', 'age 16');
  assertEqual(deriveAgeBracket(2008, NOW_YEAR), '18-24', 'age 18');
  assertEqual(deriveAgeBracket(2002, NOW_YEAR), '18-24', 'age 24');
  assertEqual(deriveAgeBracket(2001, NOW_YEAR), '25-34', 'age 25');
  assertEqual(deriveAgeBracket(1992, NOW_YEAR), '25-34', 'age 34');
  assertEqual(deriveAgeBracket(1991, NOW_YEAR), '35-44', 'age 35');
  assertEqual(deriveAgeBracket(1982, NOW_YEAR), '35-44', 'age 44');
  assertEqual(deriveAgeBracket(1981, NOW_YEAR), '45-54', 'age 45');
  assertEqual(deriveAgeBracket(1972, NOW_YEAR), '45-54', 'age 54');
  assertEqual(deriveAgeBracket(1971, NOW_YEAR), '55+', 'age 55');
  assertEqual(deriveAgeBracket(1899, NOW_YEAR), null, 'too old year');
  assertEqual(deriveAgeBracket(2027, NOW_YEAR), null, 'future year');

  console.log('\nPayload validation');
  const ok = validateAnalyticsPayload(
    validPayload({
      event_name: 'calculation_completed',
      birth_year: 1990,
      age_bracket: '55+',
      utm_source: 'x',
      utm_medium: 'paid',
      utm_campaign: 'ny2027',
    }),
    NOW_YEAR
  );
  assert(ok.ok, 'valid calculation payload');
  if (ok.ok) {
    assertEqual(ok.event.ageBracket, '35-44', 'server derives age bracket and ignores client value');
    assertEqual(ok.event.birthYear, 1990, 'stores birth year');
    assertEqual(ok.event.utmSource, 'x', 'utm source');
  }

  const badEvent = validateAnalyticsPayload(validPayload({ event_name: 'login' }), NOW_YEAR);
  assert(!badEvent.ok, 'rejects unknown event names');

  const feedbackClick = validateAnalyticsPayload(
    validPayload({
      event_name: 'feedback_click',
      path: '/terms',
      metadata: { device_category: 'desktop', feature: 'feedback', placement: 'terms' },
    }),
    NOW_YEAR
  );
  assert(feedbackClick.ok, 'accepts feedback_click with placement');
  if (feedbackClick.ok) {
    assertEqual(feedbackClick.event.eventName, 'feedback_click', 'stores feedback_click');
    assertEqual(feedbackClick.event.metadata.placement, 'terms', 'stores feedback placement');
  }

  const pii = validateAnalyticsPayload(validPayload({ email: 'a@b.c' }), NOW_YEAR);
  assert(!pii.ok, 'rejects email field');

  const badSession = validateAnalyticsPayload(validPayload({ session_id: 'short' }), NOW_YEAR);
  assert(!badSession.ok, 'rejects short session id');

  const badYear = validateAnalyticsPayload(validPayload({ birth_year: 1800 }), NOW_YEAR);
  assert(!badYear.ok, 'rejects out-of-range birth year');

  const badMeta = validateAnalyticsPayload(
    validPayload({ metadata: { email: 'hidden' } }),
    NOW_YEAR
  );
  assert(!badMeta.ok, 'rejects PII metadata keys');

  const badPath = validateAnalyticsPayload(validPayload({ path: 'https://evil.example' }), NOW_YEAR);
  assert(!badPath.ok, 'rejects absolute path');

  console.log('\nReceipt and unlock path normalization');
  const liveSessionId = `cs_live_${'A1b2C3d4E5'.repeat(6)}`.slice(0, 66);
  const receiptPayload = Buffer.from(
    JSON.stringify({
      v: 1,
      sid: liveSessionId,
      solarYear: 1990,
      solarMonth: 5,
      solarDay: 15,
      iat: 1735488000,
      birthHour: 8,
    })
  )
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  const receiptSignature = 'I8Sm5HF7z67JlHPRdSMjcTTtw-r3FLHGDF9M1isdMO0';
  const receiptToken = `${receiptPayload}.${receiptSignature}`;
  const rawReceiptPath = `/receipt/${receiptToken}`;
  assert(
    rawReceiptPath.length >= 245,
    `realistic receipt path should be ~245+ chars, got ${rawReceiptPath.length}`
  );
  assert(
    rawReceiptPath.length > ANALYTICS_MAX_PATH_LENGTH,
    'raw receipt path exceeds the 200-character analytics limit'
  );
  assert(
    !isAnalyticsPathAllowed(rawReceiptPath),
    'raw long /receipt/<token> path fails PATH_RE / 200-char validation'
  );

  const rawReceiptValidation = validateAnalyticsPayload(
    validPayload({ path: rawReceiptPath }),
    NOW_YEAR
  );
  assert(rawReceiptValidation.ok, 'server normalizes a long receipt path instead of storing the token');
  if (rawReceiptValidation.ok) {
    assertEqual(rawReceiptValidation.event.path, '/receipt', 'validated receipt path is /receipt');
    assert(
      !String(rawReceiptValidation.event.path).includes(receiptToken),
      'validated path does not retain the signed token'
    );
    assert(
      !String(rawReceiptValidation.event.path).includes(liveSessionId),
      'validated path does not retain the Stripe session id'
    );
  }

  assertEqual(normalizeAnalyticsPath(rawReceiptPath), '/receipt', 'long receipt path normalizes to /receipt');
  assertEqual(
    normalizeAnalyticsPath(`/receipt/${receiptToken}?utm_source=x`),
    '/receipt',
    'receipt path drops query strings'
  );
  assertEqual(
    normalizeAnalyticsPath(`/unlock?session_id=${liveSessionId}`),
    '/unlock',
    'unlock path strips Stripe session_id query'
  );
  assertEqual(
    normalizeAnalyticsPath(`/unlock?session_id=${liveSessionId}&utm_source=x`),
    '/unlock',
    'unlock path strips session_id and other query params'
  );

  const shortReceiptTokenPath = '/receipt/short.token';
  assert(isAnalyticsPathAllowed(shortReceiptTokenPath), 'short receipt token path is under the length limit');
  const shortReceiptValidation = validateAnalyticsPayload(
    validPayload({ path: shortReceiptTokenPath }),
    NOW_YEAR
  );
  assert(shortReceiptValidation.ok, 'short receipt token path is accepted after normalization');
  if (shortReceiptValidation.ok) {
    assertEqual(shortReceiptValidation.event.path, '/receipt', 'short receipt tokens are never stored');
  }

  const normalizedReceiptPath = normalizeAnalyticsPath(rawReceiptPath);
  assertEqual(normalizedReceiptPath, '/receipt', 'normalized receipt path');
  assert(
    isAnalyticsPathAllowed(normalizedReceiptPath ?? ''),
    'normalized /receipt path passes PATH_RE'
  );

  const pageViewPayload = validPayload({
    event_name: 'page_view',
    path: normalizedReceiptPath,
  });
  const pageViewValidation = validateAnalyticsPayload(pageViewPayload, NOW_YEAR);
  assert(pageViewValidation.ok, 'normalized page_view payload passes server validation');
  if (pageViewValidation.ok) {
    assertEqual(pageViewValidation.event.path, '/receipt', 'page_view stores /receipt');
  }

  const purchasePayload = validPayload({
    event_name: 'purchase_completed',
    path: normalizedReceiptPath,
    metadata: { device_category: 'mobile', feature: 'purchase', plan_id: 'premium_depth' },
  });
  const purchaseValidation = validateAnalyticsPayload(purchasePayload, NOW_YEAR);
  assert(purchaseValidation.ok, 'normalized purchase_completed payload passes server validation');
  if (purchaseValidation.ok) {
    assertEqual(purchaseValidation.event.path, '/receipt', 'purchase_completed stores /receipt');
  }

  const unlockValidation = validateAnalyticsPayload(
    validPayload({
      event_name: 'page_view',
      path: `/unlock?session_id=${liveSessionId}`,
    }),
    NOW_YEAR
  );
  assert(unlockValidation.ok, 'unlock page_view with session_id query passes validation');
  if (unlockValidation.ok) {
    assertEqual(unlockValidation.event.path, '/unlock', 'unlock events store /unlock');
    assert(
      !JSON.stringify(unlockValidation.event).includes(liveSessionId),
      'unlock validation result does not retain the Stripe session id'
    );
  }

  const leakedSessionPath = validateAnalyticsPayload(
    validPayload({ path: `/r/${liveSessionId}` }),
    NOW_YEAR
  );
  assert(!leakedSessionPath.ok, 'rejects paths that still contain a Stripe session id');

  const unrelatedLongPath = `/${'a'.repeat(ANALYTICS_MAX_PATH_LENGTH)}`;
  assert(!isAnalyticsPathAllowed(unrelatedLongPath), 'unrelated paths still obey the 200-character limit');
  const unrelatedLongValidation = validateAnalyticsPayload(
    validPayload({ path: unrelatedLongPath }),
    NOW_YEAR
  );
  assert(!unrelatedLongValidation.ok, 'does not raise the 200-character path limit');

  console.log('\nAdmin auth guard');
  assert(timingSafeEqualString('secret-token', 'secret-token'), 'equal secrets match');
  assert(!timingSafeEqualString('secret-token', 'secret-tokem'), 'different secrets fail');
  assert(!timingSafeEqualString('short', 'much-longer-secret'), 'different lengths fail safely');

  const missingSecret = authorizeAdminRequest(new Headers(), '', 'postgres://localhost/db');
  assert(!missingSecret.ok && missingSecret.status === 503, '503 when admin secret unset');

  const missingHeader = authorizeAdminRequest(new Headers(), 'secret-token', 'postgres://localhost/db');
  assert(!missingHeader.ok && missingHeader.status === 401, '401 when header missing');

  const wrongHeader = authorizeAdminRequest(
    new Headers({ 'x-admin-secret': 'nope' }),
    'secret-token',
    'postgres://localhost/db'
  );
  assert(!wrongHeader.ok && wrongHeader.status === 401, '401 when secret invalid');

  const bearerOk = authorizeAdminRequest(
    new Headers({ authorization: 'Bearer secret-token' }),
    'secret-token',
    'postgres://localhost/db'
  );
  assert(bearerOk.ok, 'accepts Authorization Bearer');

  const headerOk = authorizeAdminRequest(
    new Headers({ 'x-admin-secret': 'secret-token' }),
    'secret-token',
    'postgres://localhost/db'
  );
  assert(headerOk.ok, 'accepts x-admin-secret');

  const missingDb = authorizeAdminRequest(
    new Headers({ 'x-admin-secret': 'secret-token' }),
    'secret-token',
    ''
  );
  assert(!missingDb.ok && missingDb.status === 503, '503 when DB unset after auth');

  console.log('\nRoute handlers without DATABASE_URL');
  const previousDb = process.env.DATABASE_URL;
  const previousSecret = process.env.ADMIN_ANALYTICS_SECRET;
  delete process.env.DATABASE_URL;
  delete process.env.ADMIN_ANALYTICS_SECRET;

  const accepted = await postEvent(
    new Request('http://localhost/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload({ event_name: 'share_clicked' })),
    })
  );
  assertEqual(accepted.status, 202, 'event endpoint no-ops with 202 when DB unset');

  const rejected = await postEvent(
    new Request('http://localhost/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload({ event_name: 'not_real' })),
    })
  );
  assertEqual(rejected.status, 400, 'event endpoint rejects invalid payload');

  const rawLongReceiptRejectedByLimit = !isAnalyticsPathAllowed(rawReceiptPath);
  assert(rawLongReceiptRejectedByLimit, 'raw long receipt path would fail the 200-char limit');

  const receiptPageView = await postEvent(
    new Request('http://localhost/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        validPayload({
          event_name: 'page_view',
          path: normalizeAnalyticsPath(rawReceiptPath),
        })
      ),
    })
  );
  assertEqual(receiptPageView.status, 202, 'normalized receipt page_view is accepted');
  const receiptPageViewBody = (await receiptPageView.json()) as { ok?: boolean; stored?: boolean };
  assertEqual(receiptPageViewBody.stored, false, 'receipt page_view no-ops without DB');

  const receiptPurchase = await postEvent(
    new Request('http://localhost/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        validPayload({
          event_name: 'purchase_completed',
          path: normalizeAnalyticsPath(rawReceiptPath),
          metadata: { device_category: 'desktop', feature: 'purchase', plan_id: 'premium_depth' },
        })
      ),
    })
  );
  assertEqual(receiptPurchase.status, 202, 'normalized purchase_completed is accepted');

  const rawReceiptAcceptedAfterNormalize = await postEvent(
    new Request('http://localhost/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        validPayload({
          event_name: 'purchase_completed',
          path: rawReceiptPath,
          metadata: { device_category: 'desktop', feature: 'purchase', plan_id: 'premium_depth' },
        })
      ),
    })
  );
  assertEqual(
    rawReceiptAcceptedAfterNormalize.status,
    202,
    'raw long receipt path is normalized server-side and accepted'
  );

  const unlockPageView = await postEvent(
    new Request('http://localhost/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        validPayload({
          event_name: 'page_view',
          path: `/unlock?session_id=${liveSessionId}`,
        })
      ),
    })
  );
  assertEqual(unlockPageView.status, 202, 'unlock page_view with session_id query is accepted');

  const adminUnconfigured = await getSummary(
    new Request('http://localhost/api/admin/analytics/summary')
  );
  assertEqual(adminUnconfigured.status, 503, 'admin summary 503 when secret unset');

  process.env.ADMIN_ANALYTICS_SECRET = 'secret-token';
  const adminUnauthorized = await getSummary(
    new Request('http://localhost/api/admin/analytics/summary', {
      headers: { 'x-admin-secret': 'wrong' },
    })
  );
  assertEqual(adminUnauthorized.status, 401, 'admin summary 401 when secret invalid');

  const adminNoDb = await getSummary(
    new Request('http://localhost/api/admin/analytics/summary', {
      headers: { authorization: 'Bearer secret-token' },
    })
  );
  assertEqual(adminNoDb.status, 503, 'admin summary 503 when DB unset');

  if (previousDb === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = previousDb;
  if (previousSecret === undefined) delete process.env.ADMIN_ANALYTICS_SECRET;
  else process.env.ADMIN_ANALYTICS_SECRET = previousSecret;

  console.log('\nAll analytics tests passed');
}

runTests().catch((error) => {
  console.error(error);
  process.exit(1);
});
