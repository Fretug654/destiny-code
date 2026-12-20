import type { DualChartResult } from '@/utils/destinyCalculator';
import { type TarotCard, TAROT_CARDS } from '@/lib/tarotCards';

/** Format date as "YYYY 年 M 月 D 日" */
function formatDateLabel(date: Date): string {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

const THEMES = ['love', 'career', 'self'] as const;

const THEME_LABELS: Record<(typeof THEMES)[number], string> = {
  love: '感情與人際',
  career: '事業與學習',
  self: '自我成長',
};

export interface DailyTarot {
  dateLabel: string;
  card: TarotCard;
  theme: 'love' | 'career' | 'self';
  note: string;
}

export function drawDailyTarot(
  result: DualChartResult & { birthData?: { solarMonth: number; solarDay: number; solarYear: number } },
  referenceDate: Date
): DailyTarot {
  const birthYear = result.birthData?.solarYear ?? 2000;
  const birthMonth = result.birthData?.solarMonth ?? 1;
  const birthDay = result.birthData?.solarDay ?? 1;

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  const seed =
    birthYear * 10000 +
    birthMonth * 100 +
    birthDay +
    refYear * 7 +
    refMonth * 31 +
    refDay * 131;

  const index = (Math.imul(seed, 2654435761) >>> 0) % 22;
  const card = TAROT_CARDS[index] ?? TAROT_CARDS[0];
  const theme = THEMES[((seed % 3) + 3) % 3];
  const themeLabel = THEME_LABELS[theme];
  const kw = card.keywords.join('、');
  const note = `在${themeLabel}面向，${kw}的能量特別值得你今天留神體會。`;

  return {
    dateLabel: formatDateLabel(referenceDate),
    card,
    theme,
    note,
  };
}