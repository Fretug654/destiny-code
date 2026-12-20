import type { DualChartResult } from '@/utils/destinyCalculator';

function reduceToDigit(n: number): number {
  while (n > 9) {
    n = String(n)
      .split('')
      .reduce((sum, digit) => sum + parseInt(digit, 10), 0);
  }
  return n || 1;
}

interface PersonalYearEntry {
  themeTitle: string;
  summary: string;
  careerTip: string;
  loveTip: string;
  healthTip: string;
}

const PERSONAL_YEAR_TABLE: Record<number, PersonalYearEntry> = {
  1: {
    themeTitle: '開局之年',
    summary: '適合啟動新計畫、釐清方向，勇敢為自己站出一步的一年。',
    careerTip: '主動提案或學習新技能，別等別人指派機會。',
    loveTip: '單身者可拓展社交圈；伴侶間適合共同訂立小目標。',
    healthTip: '保持規律作息，讓身體跟上你的新節奏。',
  },
  2: {
    themeTitle: '合作之年',
    summary: '人際與夥伴關係是今年的主軸，傾聽與配合會帶來助力。',
    careerTip: '團隊協作優於單打獨鬥，尋求導師或夥伴支持。',
    loveTip: '多一點耐心與傾聽，關係會在細膩中加深。',
    healthTip: '情緒需要出口，適度與信任的人聊聊。',
  },
  3: {
    themeTitle: '表達之年',
    summary: '創意、溝通與外在展現活力充沛，適合讓才被看見。',
    careerTip: '投稿、簡報、寫作或社群分享都有良好回饋。',
    loveTip: '真誠表達感受，但要留意用詞以免誤會。',
    healthTip: '別因社交過度而忽略休息，留一空檔給自己。',
  },
  4: {
    themeTitle: '建設之年',
    summary: '腳踏實地、打基礎的一年，穩定的累積將在往後開花。',
    careerTip: '優化流程、整理資料，把散漫的專案收斂完成。',
    loveTip: '用行動而非空話表達承諾，一起規劃務實步驟。',
    healthTip: '固定運動或散步習慣，有助於釋放壓力。',
  },
  5: {
    themeTitle: '變動之年',
    summary: '變化與機會並存，保持彈性才能抓住突如其來的轉折。',
    careerTip: '嘗試跨界學習或短期專案，拓展視野。',
    loveTip: '給彼此空間，新體驗能為關係注入新鮮感。',
    healthTip: '行程易亂，預留緩衝時間避免過度疲勞。',
  },
  6: {
    themeTitle: '責任之年',
    summary: '家庭、服務與承擔主題突出，在付出與自我之間找平衡。',
    careerTip: '可能被委以重任，學會適度說不、分配任務。',
    loveTip: '關懷家人長輩，伴侶間分擔家務會更和諧。',
    healthTip: '忙碌時更要定時用餐，別用忙碌當忽略自己的理由。',
  },
  7: {
    themeTitle: '內省之年',
    summary: '適合進修、沉思與釐清內心真正想要的方向。',
    careerTip: '深度研究一門專業，或進行年中策略複盤。',
    loveTip: '獨處時間增加是正常的，坦誠溝通彼此需求即可。',
    healthTip: '減少睡前螢幕時間，讓大腦有放鬆空間。',
  },
  8: {
    themeTitle: '收穫之年',
    summary: '努力有機會轉化為可見成果，適合談判與整合資源。',
    careerTip: '把握談薪、簽約或升遷相關的關鍵時機。',
    loveTip: '在關係中也要尊重界線，避免過度控制對方。',
    healthTip: '工作節奏緊時，記得安排短暫離開桌面的休息。',
  },
  9: {
    themeTitle: '圓滿之年',
    summary: '一個循環即將收尾，整理、告別與感謝是今年課題。',
    careerTip: '完成尚未收尾的專案，為下個階段騰出空間。',
    loveTip: '珍惜當下擁有的連結，適度放下已不再契合的關係。',
    healthTip: '身心都需要收尾與恢復，安排一次犒賞自己的小旅行或休整日。',
  },
};

interface PersonalMonthEntry {
  keyword: string;
  tip: string;
}

const PERSONAL_MONTH_TABLE: Record<number, PersonalMonthEntry> = {
  1: { keyword: '啟動', tip: '設定本月初階目標並付諸行動' },
  2: { keyword: '連結', tip: '主動聯繫一位重要的人' },
  3: { keyword: '表達', tip: '分享一個想法或作品' },
  4: { keyword: '穩固', tip: '整理一處工作學習空間' },
  5: { keyword: '調整', tip: '嘗試一種新的日常路線或方法' },
  6: { keyword: '照顧', tip: '為自己或家人做一件貼心小事' },
  7: { keyword: '沉澱', tip: '留半日不排行程給自己' },
  8: { keyword: '推進', tip: '完成一件拖延的關鍵任務' },
  9: { keyword: '收尾', tip: '檢視並完結一個舊待辦' },
};

export interface YearlyMonth {
  month: number;
  personalMonth: number;
  stars: 1 | 2 | 3 | 4 | 5;
  keyword: string;
  tip: string;
}

export interface YearlyForecast {
  year: number;
  personalYear: number;
  themeTitle: string;
  summary: string;
  careerTip: string;
  loveTip: string;
  healthTip: string;
  months: YearlyMonth[];
  bestMonths: number[];
  carefulMonths: number[];
}

export function calculateYearlyForecast(
  result: DualChartResult & { birthData?: { solarMonth: number; solarDay: number; solarYear: number } },
  year: number
): YearlyForecast {
  const birthMonth = result.birthData?.solarMonth ?? 1;
  const birthDay = result.birthData?.solarDay ?? 1;

  const personalYear = reduceToDigit(birthMonth + birthDay + year);
  const yearEntry = PERSONAL_YEAR_TABLE[personalYear] ?? PERSONAL_YEAR_TABLE[1];

  const months: YearlyMonth[] = [];
  for (let month = 1; month <= 12; month++) {
    const pm = reduceToDigit(personalYear + month);
    const monthEntry = PERSONAL_MONTH_TABLE[pm] ?? PERSONAL_MONTH_TABLE[1];
    const rawStars = 1 + ((pm * 3 + personalYear * 2 + month) % 5);
    const stars = rawStars as 1 | 2 | 3 | 4 | 5;
    months.push({
      month,
      personalMonth: pm,
      stars,
      keyword: monthEntry.keyword,
      tip: monthEntry.tip,
    });
  }

  const maxStars = Math.max(...months.map((m) => m.stars));
  const minStars = Math.min(...months.map((m) => m.stars));

  let bestMonths = months.filter((m) => m.stars === maxStars).map((m) => m.month).sort((a, b) => a - b);
  if (bestMonths.length > 3) {
    bestMonths = bestMonths.slice(0, 3);
  }

  let carefulMonths = months
    .filter((m) => m.stars === minStars && !bestMonths.includes(m.month))
    .map((m) => m.month)
    .sort((a, b) => a - b);
  if (carefulMonths.length > 2) {
    carefulMonths = carefulMonths.slice(0, 2);
  }

  return {
    year,
    personalYear,
    themeTitle: yearEntry.themeTitle,
    summary: yearEntry.summary,
    careerTip: yearEntry.careerTip,
    loveTip: yearEntry.loveTip,
    healthTip: yearEntry.healthTip,
    months,
    bestMonths,
    carefulMonths,
  };
}