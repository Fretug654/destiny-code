/** Parse and validate a YYYY-MM-DD birth date string. */
export function parseBirthDateParam(raw: string | null): string | null {
  if (!raw) return null;
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const y = Number(match[1]);
  const m = Number(match[2]);
  const day = Number(match[3]);

  if (y < 1900) return null;
  const now = new Date();
  const currentYear = now.getFullYear();
  if (y > currentYear) return null;

  const d = new Date(y, m - 1, day);
  if (d.getFullYear() !== y || d.getMonth() + 1 !== m || d.getDate() !== day) {
    return null;
  }

  return raw;
}
