import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  parseCheckoutBirthInput,
  type CheckoutBirthInput,
} from '@/lib/checkoutInput';

export type ReceiptPayload = CheckoutBirthInput & {
  v: 1;
  sid: string;
  iat: number;
};

export type VerifyReceiptResult =
  | { ok: true; payload: ReceiptPayload }
  | { ok: false; error: string };

function getSigningSecret(): string | null {
  const secret = process.env.RECEIPT_SIGNING_SECRET?.trim();
  return secret ? secret : null;
}

function toBase64Url(value: string | Buffer): string {
  return Buffer.from(value)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromBase64Url(value: string): Buffer {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLength), 'base64');
}

function signBody(body: string, secret: string): string {
  return toBase64Url(createHmac('sha256', secret).update(body).digest());
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function isReceiptSigningConfigured(): boolean {
  return Boolean(getSigningSecret());
}

export function signReceiptToken(
  input: CheckoutBirthInput & { sid: string; iat?: number }
): string {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error('RECEIPT_SIGNING_SECRET is not configured');
  }

  const payload: ReceiptPayload = {
    v: 1,
    sid: input.sid,
    solarYear: input.solarYear,
    solarMonth: input.solarMonth,
    solarDay: input.solarDay,
    iat: input.iat ?? Math.floor(Date.now() / 1000),
  };
  if (input.birthHour !== undefined) {
    payload.birthHour = input.birthHour;
  }

  const body = toBase64Url(JSON.stringify(payload));
  return `${body}.${signBody(body, secret)}`;
}

export function verifyReceiptToken(token: string | null | undefined): VerifyReceiptResult {
  const secret = getSigningSecret();
  if (!secret) {
    return { ok: false, error: '收據驗證尚未設定完成' };
  }
  if (!token || typeof token !== 'string') {
    return { ok: false, error: '缺少收據憑證' };
  }

  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { ok: false, error: '收據憑證格式不正確' };
  }

  const [body, signature] = parts;
  const expected = signBody(body, secret);
  if (!safeEqual(signature, expected)) {
    return { ok: false, error: '收據憑證無效或已遭竄改' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase64Url(body).toString('utf8'));
  } catch {
    return { ok: false, error: '收據憑證無法解析' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: '收據憑證內容不正確' };
  }

  const data = parsed as Record<string, unknown>;
  if (data.v !== 1 || typeof data.sid !== 'string' || !data.sid.startsWith('cs_')) {
    return { ok: false, error: '收據憑證內容不正確' };
  }
  if (typeof data.iat !== 'number' || !Number.isInteger(data.iat) || data.iat <= 0) {
    return { ok: false, error: '收據憑證內容不正確' };
  }

  const birth = parseCheckoutBirthInput({
    solarYear: data.solarYear,
    solarMonth: data.solarMonth,
    solarDay: data.solarDay,
    birthHour: data.birthHour,
  });
  if (!birth.ok) {
    return { ok: false, error: '收據中的命盤資料不正確' };
  }

  const payload: ReceiptPayload = {
    v: 1,
    sid: data.sid,
    iat: data.iat,
    ...birth.value,
  };
  return { ok: true, payload };
}
