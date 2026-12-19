import type { DualChartResult } from '@/utils/destinyCalculator';
import { NUMBER_READINGS, ReadingNumber, reduceMaster } from '@/lib/readings';

/** Reduce to single digit 1-9 (no master numbers) */
function reduceToDigit(n: number): number {
  while (n > 9) {
    n = String(n).split('').reduce((sum, digit) => sum + parseInt(digit, 10), 0);
  }
  return n || 1;
}

interface DailyFortuneTableEntry {
  theme: string;
  luckyColor: string;
  luckyAction: string;
}

const DAILY_FORTUNE_TABLE: Record<number, DailyFortuneTableEntry> = {
  1: { theme: '開創新局', luckyColor: '紅色', luckyAction: '嘗試一件從未做過的事' },
  2: { theme: '合作雙贏', luckyColor: '橙色', luckyAction: '主動聯繫一位老朋友' },
  3: { theme: '表達創意', luckyColor: '黃色', luckyAction: '寫下三個想法並付諸行動' },
  4: { theme: '穩步建設', luckyColor: '綠色', luckyAction: '整理桌面與檔案' },
  5: { theme: '靈活變通', luckyColor: '青色', luckyAction: '走一條不同的回家路' },
  6: { theme: '責任擔當', luckyColor: '藍色', luckyAction: '完成一項拖延已久的任務' },
  7: { theme: '內省沉澱', luckyColor: '靛色', luckyAction: '靜心冥想 10 分鐘' },
  8: { theme: '掌握權威', luckyColor: '紫色', luckyAction: '做一個重要決定' },
  9: { theme: '圓滿收穫', luckyColor: '金色', luckyAction: '感謝三位幫助過你的人' },
};

interface MonthlyFortuneTableEntry {
  theme: string;
  careerTip: string;
  loveTip: string;
  reminder: string;
}

const MONTHLY_FORTUNE_TABLE: Record<number, MonthlyFortuneTableEntry> = {
  1: { theme: '啟動月', careerTip: '適合啟動新專案、制定年度計畫', loveTip: '單身者適合展開新認識，伴侶關係需主動溝通', reminder: '避免衝動決策，步驟要扎實' },
  2: { theme: '合作月', careerTip: '團隊協作運佳，適合尋求夥伴或資源整合', loveTip: '雙向付出是關鍵，多傾聽對方需求', reminder: '不要過度犧牲自己，界限要清晰' },
  3: { theme: '表達月', careerTip: '發聲時機，適合提案、演講、創意輸出', loveTip: '真誠表達內心感受，浪漫指數上升', reminder: '言語鋒芒太露易招誤解，留三分餘地' },
  4: { theme: '建設月', careerTip: '踏實執行、流程優化、基礎鞏固', loveTip: '關係進入穩定期，共同規劃未來', reminder: '過度完美主義會拖慢進度，適度放寬' },
  5: { theme: '變動月', careerTip: '適應變化、嘗試新工具、跨領域學習', loveTip: '給彼此空間，適度新鮮感有助關係', reminder: '不穩定感強，財務與行程留緩衝' },
  6: { theme: '責任月', careerTip: '主管交付關鍵任務，家庭事務較多', loveTip: '關懷家人長輩，伴侶間分擔家務', reminder: '壓力大時注意情緒宣洩，別壓抑' },
  7: { theme: '內省月', careerTip: '策略複盤、技能深造、靜心規劃', loveTip: '獨處時間增加，內在成長帶動關係升溫', reminder: '避免過度鑽牛角尖，適度社交解悶' },
  8: { theme: '權威月', careerTip: '決策權在手，適合談判、簽約、擴張', loveTip: '掌握關係主導權，但須溫柔堅定', reminder: '權力濫用易生怨氣，以服務心領導' },
  9: { theme: '收穫月', careerTip: '階段性成果顯現，適合總結歸檔', loveTip: '舊情人緣可能回頭，珍惜當下擁有', reminder: '結束也是新開始，妥善收尾最關鍵' },
};

/** Format date as "YYYY 年 M 月 D 日" */
function formatDateLabel(date: Date): string {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

/** Format month as "YYYY 年 M 月" */
function formatMonthLabel(date: Date): string {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`;
}

export interface DailyFortune {
  dateLabel: string;
  personalDay: number;
  energyScore: number;
  themeTitle: string;
  outerAdvice: string;
  innerAdvice: string;
  luckyColor: string;
  luckyNumber: number;
  luckyAction: string;
}

export function calculateDailyFortune(
  result: DualChartResult & { birthData?: { solarMonth: number; solarDay: number; solarYear: number } },
  referenceDate: Date
): DailyFortune {
  const birthMonth = result.birthData?.solarMonth ?? 1;
  const birthDay = result.birthData?.solarDay ?? 1;

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  const personalYear = reduceToDigit(birthMonth + birthDay + refYear);
  const personalMonth = reduceToDigit(personalYear + refMonth);
  const personalDay = reduceToDigit(personalMonth + refDay);

  const table = DAILY_FORTUNE_TABLE[personalDay] ?? DAILY_FORTUNE_TABLE[1];

  const solarLP = reduceMaster(result.solar.lifePathNumber);
  const lunarLP = reduceMaster(result.lunar.lifePathNumber);
  const solarTitle = NUMBER_READINGS[solarLP as ReadingNumber]?.title || '';
  const lunarTitle = NUMBER_READINGS[lunarLP as ReadingNumber]?.title || '';

  const energyScore = 60 + ((personalDay * 7 + solarLP * 3 + lunarLP * 5 + refDay) % 39);
  const luckyNumber = reduceToDigit(personalDay + lunarLP);

  return {
    dateLabel: formatDateLabel(referenceDate),
    personalDay,
    energyScore,
    themeTitle: table.theme,
    outerAdvice: `你的外在性格（${solarTitle}）遇上「${table.theme}」的日子，${table.luckyAction}。`,
    innerAdvice: `內在天命（${lunarTitle}）共振「${table.theme}」，建議${table.luckyAction}。`,
    luckyColor: table.luckyColor,
    luckyNumber,
    luckyAction: table.luckyAction,
  };
}

export interface MonthlyFortune {
  monthLabel: string;
  personalMonth: number;
  themeTitle: string;
  summary: string;
  careerTip: string;
  loveTip: string;
  reminder: string;
}

export function calculateMonthlyFortune(
  result: DualChartResult & { birthData?: { solarMonth: number; solarDay: number; solarYear: number } },
  referenceDate: Date
): MonthlyFortune {
  const birthMonth = result.birthData?.solarMonth ?? 1;
  const birthDay = result.birthData?.solarDay ?? 1;

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;

  const personalYear = reduceToDigit(birthMonth + birthDay + refYear);
  const personalMonth = reduceToDigit(personalYear + refMonth);

  const table = MONTHLY_FORTUNE_TABLE[personalMonth] ?? MONTHLY_FORTUNE_TABLE[1];

  const solarLP = reduceMaster(result.solar.lifePathNumber);
  const lunarLP = reduceMaster(result.lunar.lifePathNumber);
  const solarTitle = NUMBER_READINGS[solarLP as ReadingNumber]?.title || '';
  const lunarTitle = NUMBER_READINGS[lunarLP as ReadingNumber]?.title || '';

  return {
    monthLabel: formatMonthLabel(referenceDate),
    personalMonth,
    themeTitle: table.theme,
    summary: `本月你的外在性格（${solarTitle}）與內在天命（${lunarTitle}）共同進入「${table.theme}」。${table.reminder}`,
    careerTip: table.careerTip,
    loveTip: table.loveTip,
    reminder: table.reminder,
  };
}