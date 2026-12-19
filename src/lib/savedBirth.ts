const KEY = 'destiny_code_saved_birth';

export interface SavedBirth {
  year: number;
  month: number;
  day: number;
  hour?: number;
}

export function saveBirth(birth: SavedBirth): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KEY, JSON.stringify(birth));
    window.dispatchEvent(new CustomEvent('destiny-saved-birth', { detail: birth }));
  } catch {
    // ignore quota/private mode errors
  }
}

export function clearBirth(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new CustomEvent('destiny-saved-birth', { detail: null }));
  } catch {
    // ignore
  }
}

function getRaw(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KEY);
}

function parseRaw(raw: string | null): SavedBirth | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      typeof parsed.year !== 'number' ||
      typeof parsed.month !== 'number' ||
      typeof parsed.day !== 'number' ||
      parsed.year < 1900 ||
      parsed.year > new Date().getFullYear() ||
      parsed.month < 1 ||
      parsed.month > 12 ||
      parsed.day < 1 ||
      parsed.day > 31
    ) {
      return null;
    }
    return {
      year: parsed.year,
      month: parsed.month,
      day: parsed.day,
      hour: typeof parsed.hour === 'number' ? parsed.hour : undefined,
    };
  } catch {
    return null;
  }
}

export function getSavedBirthSnapshot(): string | null {
  return getRaw();
}

export function parseSavedBirth(raw: string | null): SavedBirth | null {
  return parseRaw(raw);
}

export function subscribeSavedBirth(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener('destiny-saved-birth', handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener('destiny-saved-birth', handler);
  };
}