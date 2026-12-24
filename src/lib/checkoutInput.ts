export type CheckoutBirthInput = {
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  birthHour?: number;
};

export type ParseBirthInputResult =
  | { ok: true; value: CheckoutBirthInput }
  | { ok: false; error: string };

const MIN_YEAR = 1900;

function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function currentYear(): number {
  return new Date().getFullYear();
}

export function parseCheckoutBirthInput(raw: unknown): ParseBirthInputResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: '缺少出生日期資料' };
  }

  const body = raw as Record<string, unknown>;
  const solarYear = body.solarYear;
  const solarMonth = body.solarMonth;
  const solarDay = body.solarDay;
  const birthHour = body.birthHour;

  if (!isInteger(solarYear) || !isInteger(solarMonth) || !isInteger(solarDay)) {
    return { ok: false, error: '出生日期格式不正確' };
  }

  if (solarYear < MIN_YEAR || solarYear > currentYear()) {
    return { ok: false, error: '出生年份超出可計算範圍' };
  }

  if (solarMonth < 1 || solarMonth > 12) {
    return { ok: false, error: '出生月份不正確' };
  }

  if (solarDay < 1 || solarDay > daysInMonth(solarYear, solarMonth)) {
    return { ok: false, error: '出生日期不正確' };
  }

  if (birthHour !== undefined && birthHour !== null && birthHour !== '') {
    if (!isInteger(birthHour) || birthHour < 0 || birthHour > 23) {
      return { ok: false, error: '出生時辰不正確' };
    }
    return {
      ok: true,
      value: { solarYear, solarMonth, solarDay, birthHour },
    };
  }

  return {
    ok: true,
    value: { solarYear, solarMonth, solarDay },
  };
}

export function birthInputToMetadata(input: CheckoutBirthInput): Record<string, string> {
  const metadata: Record<string, string> = {
    product: 'destiny_code_premium_depth',
    solarYear: String(input.solarYear),
    solarMonth: String(input.solarMonth),
    solarDay: String(input.solarDay),
  };
  if (input.birthHour !== undefined) {
    metadata.birthHour = String(input.birthHour);
  }
  return metadata;
}

export function metadataToBirthInput(
  metadata: Record<string, string> | null | undefined
): CheckoutBirthInput | null {
  if (!metadata) return null;
  const parsed = parseCheckoutBirthInput({
    solarYear: Number(metadata.solarYear),
    solarMonth: Number(metadata.solarMonth),
    solarDay: Number(metadata.solarDay),
    birthHour:
      metadata.birthHour === undefined || metadata.birthHour === ''
        ? undefined
        : Number(metadata.birthHour),
  });
  return parsed.ok ? parsed.value : null;
}

export function birthInputToDate(input: CheckoutBirthInput): Date {
  return new Date(input.solarYear, input.solarMonth - 1, input.solarDay, 12, 0, 0);
}
