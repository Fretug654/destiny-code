import { CHARACTER_LIFE_PATHS } from '@/lib/characterArt';
import { getPersonaArchetypeTitle, type ReadingNumber } from '@/lib/readings';
import { SITE_BRAND } from '@/lib/brand';

export type ResultSlugParts = {
  solar: ReadingNumber;
  lunar: ReadingNumber;
  gap: number;
};

const VALID_ARCHETYPES = new Set<number>(CHARACTER_LIFE_PATHS);

export function isReadingNumber(n: number): n is ReadingNumber {
  return VALID_ARCHETYPES.has(n);
}

export function parseResultSlug(slug: string): ResultSlugParts | null {
  const match = /^(\d+)-(\d+)-(\d+)$/.exec(slug);
  if (!match) return null;

  const solarRaw = match[1];
  const lunarRaw = match[2];
  const gapRaw = match[3];

  if (solarRaw !== String(Number(solarRaw))) return null;
  if (lunarRaw !== String(Number(lunarRaw))) return null;
  if (gapRaw !== String(Number(gapRaw))) return null;

  const solar = Number(solarRaw);
  const lunar = Number(lunarRaw);
  const gap = Number(gapRaw);

  if (!isReadingNumber(solar) || !isReadingNumber(lunar)) return null;
  if (!Number.isInteger(gap) || gap < 0 || gap > 100) return null;

  return { solar, lunar, gap };
}

export function buildResultSlug(solar: number, lunar: number, gap: number): string {
  return `${solar}-${lunar}-${Math.round(gap)}`;
}

export function getArchetypeTitle(n: ReadingNumber): string {
  return getPersonaArchetypeTitle(n, '命格角色');
}

export function buildResultSummary(solar: ReadingNumber, lunar: ReadingNumber, gap: number): string {
  return `外在你是【${getArchetypeTitle(solar)}】，內在你是【${getArchetypeTitle(lunar)}】，雙曆反差度 ${gap}%。`;
}

export function buildShareCaption(solar: ReadingNumber, lunar: ReadingNumber, gap: number, newYearLine?: string): string {
  const base = `我剛測了${SITE_BRAND}：外在我是【${getArchetypeTitle(solar)}】，內在我是【${getArchetypeTitle(lunar)}】，雙曆反差度 ${gap}%。來測測你的雙曆反差。`;
  return newYearLine ? `${base}\n${newYearLine}` : base;
}
