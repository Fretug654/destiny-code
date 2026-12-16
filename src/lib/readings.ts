/**
 * Content module for free results upgrade
 * 數字命理讀數內容模組 — 僅供娛樂與自我探索參考
 */

// ============================================================
// Types
// ============================================================

export type ReadingNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 11 | 22 | 33;

export interface NumberReading {
  number: ReadingNumber;
  title: string;            // 例：表達者
  rootNumber?: number;      // 大師數先有：11→2, 22→4, 33→6
  keywords: string[];       // 3–5 個
  outer: string;            // 陽曆外在：別人眼中的你，80–140 字
  inner: string;            // 陰曆內在：私下的渴望與課題，80–140 字
  innerLesson: string;      // 內在課題一句
  strengths: string[];      // 3 項
  blindspots: string[];     // 2–3 項
  love: string;             // 感情中的表現
  work: string;             // 工作中的表現
  social: string;           // 朋友與社交中的表現
  draft?: boolean;          // 未寫正式內容時為 true
}

export interface GridMeaning {
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  label: string;            // 沿用：1 開創、2 合作、3 表達、4 謀略、5 核心、6 責任、7 智慧、8 權威、9 理想
  meaning: string;
  once: string;
  multiple: string;         // ≥2 次
  missing: string;
  draft?: boolean;
}

export type ContrastLevel = "low" | "mild" | "medium" | "high";

export interface ContrastReading {
  level: ContrastLevel;
  levelLabel: string;       // 低反差／輕度反差／中度反差／高反差
  summary: string;
  love: string;
  work: string;
  social: string;
  quote: string;
  rarityNote?: string;
}

// ============================================================
// Number Readings — 12 numbers (draft placeholders)
// ============================================================

// Titles from existing LIFE_PATH_MEANINGS in destinyCalculator.ts
const TITLES: Record<ReadingNumber, string> = {
  1: '領袖數',
  2: '協調者',
  3: '表達者',
  4: '建設者',
  5: '自由者',
  6: '養育者',
  7: '求真者',
  8: '掌權者',
  9: '人道者',
  11: '靈感大師',
  22: '大建築師',
  33: '大師導師',
};

const ROOT_NUMBERS: Record<ReadingNumber, number | undefined> = {
  1: undefined,
  2: undefined,
  3: undefined,
  4: undefined,
  5: undefined,
  6: undefined,
  7: undefined,
  8: undefined,
  9: undefined,
  11: 2,
  22: 4,
  33: 6,
};

function createDraftReading(number: ReadingNumber): NumberReading {
  return {
    number,
    title: TITLES[number],
    rootNumber: ROOT_NUMBERS[number],
    keywords: [],
    outer: '',
    inner: '',
    innerLesson: '',
    strengths: [],
    blindspots: [],
    love: '',
    work: '',
    social: '',
    draft: true,
  };
}

// Full readings for numbers 1, 3, 8 (Round 5)
// Others remain as drafts
function createReading1(): NumberReading {
  return {
    number: 1,
    title: TITLES[1],
    rootNumber: ROOT_NUMBERS[1],
    keywords: ['獨立', '開創', '主導', '果斷'],
    outer: '別人眼中的你，是那個會先站出來的人。你習慣自己拿主意，不太喜歡被安排，遇到問題傾向直接動手解決。即使心裡沒把握，外表也常顯得有自信，因此容易被推到帶頭的位置。',
    inner: '內心深處，你很需要證明自己的能力，也渴望被認可為「有本事的人」。你不太習慣示弱，寧願自己扛，久了容易累，卻很少說出口。',
    innerLesson: '學會接受幫助，不等於失去主導權。',
    strengths: ['決斷快', '敢開路', '有責任扛事'],
    blindspots: ['固執', '聽不進意見', '容易覺得孤單'],
    love: '喜歡有主見的對象，但容易不自覺主導關係；學會問對方想要什麼，感情會更穩。',
    work: '適合能自主決定的角色或開創新項目；在層層指揮下容易感到受限。',
    social: '朋友常找你拿主意；偶爾放下主導，別人會更願意靠近你。',
    draft: false,
  };
}

function createReading3(): NumberReading {
  return {
    number: 3,
    title: TITLES[3],
    rootNumber: ROOT_NUMBERS[3],
    keywords: ['表達', '創意', '樂觀', '人緣'],
    outer: '你很容易成為人群中的亮點。說話有畫面、有幽默感，懂得把氣氛帶起來，別人也常覺得你樂觀、好相處。你對美感和創意有天分，喜歡把想法說出來或做出來。',
    inner: '內心其實比外表敏感。你很在意別人的反應，遇到低潮時可能用玩笑帶過，不想讓人看到脆弱的一面。有時點子很多，卻難以持續到完成。',
    innerLesson: '允許自己不總是開心，真實的情緒也值得被表達。',
    strengths: ['溝通力強', '創意豐富', '能感染他人'],
    blindspots: ['三分鐘熱度', '逃避沉重話題', '情緒起伏'],
    love: '需要新鮮感和交流，喜歡一起玩、一起聊的關係；沉默或冷處理會讓你特別不安。',
    work: '適合需要創意、溝通、表現的工作，如內容、設計、業務、教學；重複性高的流程容易讓你失去動力。',
    social: '朋友多、話題多，是聚會的開心果；要留意說話太快時，可能忽略別人的感受。',
    draft: false,
  };
}

function createReading8(): NumberReading {
  return {
    number: 8,
    title: TITLES[8],
    rootNumber: ROOT_NUMBERS[8],
    keywords: ['企圖心', '掌控', '成果', '現實感'],
    outer: '你給人能幹、有目標的印象。重視效率與結果，面對資源、金錢或決策時相當實際，別人常覺得你可靠，也很有企圖心。',
    inner: '內心渴望穩定與掌控感，害怕失控或被看輕。你對自己要求很高，常常把壓力藏起來，用「再努力一點」來換取安全感。',
    innerLesson: '價值不只來自成就，休息和關係也是你的一部分。',
    strengths: ['執行力強', '有商業判斷', '能承擔壓力'],
    blindspots: ['工作狂', '控制慾', '用成就衡量自己與他人'],
    love: '重視承諾與實際付出，但容易把關係經營得像專案；練習表達柔軟的一面，對方會更有安全感。',
    work: '適合管理、財務、創業或需要談判的位置；有機會發揮企圖心時最有動力。',
    social: '朋友覺得你能幹、有辦法，遇到大事會找你；偶爾展現不完美，友誼會更親近。',
    draft: false,
  };
}

export const NUMBER_READINGS: Record<ReadingNumber, NumberReading> = {
  1: createReading1(),
  2: createDraftReading(2),
  3: createReading3(),
  4: createDraftReading(4),
  5: createDraftReading(5),
  6: createDraftReading(6),
  7: createDraftReading(7),
  8: createReading8(),
  9: createDraftReading(9),
  11: createDraftReading(11),
  22: createDraftReading(22),
  33: createDraftReading(33),
};

// ============================================================
// Grid Meanings — 1–9 (draft placeholders)
// ============================================================

const GRID_LABELS: Record<number, string> = {
  1: '開創',
  2: '合作',
  3: '表達',
  4: '謀略',
  5: '核心',
  6: '責任',
  7: '智慧',
  8: '權威',
  9: '理想',
};

function createDraftGridMeaning(number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9): GridMeaning {
  return {
    number,
    label: GRID_LABELS[number],
    meaning: '',
    once: '',
    multiple: '',
    missing: '',
    draft: true,
  };
}

export const GRID_MEANINGS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, GridMeaning> = {
  1: createDraftGridMeaning(1),
  2: createDraftGridMeaning(2),
  3: createDraftGridMeaning(3),
  4: createDraftGridMeaning(4),
  5: createDraftGridMeaning(5),
  6: createDraftGridMeaning(6),
  7: createDraftGridMeaning(7),
  8: createDraftGridMeaning(8),
  9: createDraftGridMeaning(9),
};

// ============================================================
// Grid intro text
// ============================================================

export const GRID_INTRO = `
九宮格把你出生日期中出現的數字 1–9 放進九個位置，每一格代表一種性格面向，例如 1 是開創、2 是合作、5 是核心自我。數字出現越多次，代表這個面向越明顯；沒有出現的數字，則是你較少自然展現、可以慢慢發展的課題。陽曆九宮格偏向你外在表現的特質，陰曆九宮格偏向你內在的傾向。
`.trim();

// ============================================================
// Utility: reduce master numbers to root numbers
// ============================================================

/**
 * Reduce master numbers to their root numbers.
 * 11 → 2, 22 → 4, 33 → 6, others unchanged.
 */
export function reduceMaster(n: number): number {
  if (n === 11) return 2;
  if (n === 22) return 4;
  if (n === 33) return 6;
  return n;
}

// ============================================================
// Contrast level (stub — to be implemented in Round 4)
// ============================================================

/**
 * Get contrast level from index.
 * Four levels: low (0–14), mild (15–29), medium (30–39), high (40+)
 * This is a stub; will be fully implemented in Round 4.
 */
export function getContrastLevel(index: number): ContrastLevel {
  if (index >= 40) return 'high';
  if (index >= 30) return 'medium';
  if (index >= 15) return 'mild';
  return 'low';
}

/**
 * Get contrast level label in Traditional Chinese.
 */
export function getContrastLevelLabel(level: ContrastLevel): string {
  switch (level) {
    case 'low': return '低反差';
    case 'mild': return '輕度反差';
    case 'medium': return '中度反差';
    case 'high': return '高反差';
  }
}

/**
 * Build contrast reading from outer/inner life paths and index.
 * Stub — to be implemented in Round 12–13.
 */
export function buildContrastReading(
  outerLP: number,
  innerLP: number,
  index: number
): ContrastReading {
  const level = getContrastLevel(index);
  return {
    level,
    levelLabel: getContrastLevelLabel(level),
    summary: '',
    love: '',
    work: '',
    social: '',
    quote: '',
  };
}

// ============================================================
// Validation helpers
// ============================================================

/**
 * Check that all 12 number reading keys are present.
 */
export function validateNumberReadings(): { ok: boolean; missing: ReadingNumber[] } {
  const required: ReadingNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
  const missing = required.filter(k => !NUMBER_READINGS[k]);
  return { ok: missing.length === 0, missing };
}

/**
 * Check that all 9 grid meaning keys are present.
 */
export function validateGridMeanings(): { ok: boolean; missing: number[] } {
  const required: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const missing = required.filter(k => !GRID_MEANINGS[k as keyof typeof GRID_MEANINGS]);
  return { ok: missing.length === 0, missing };
}

/**
 * Check that no required fields are empty for non-draft readings.
 */
export function validateReadingCompleteness(number: ReadingNumber): { ok: boolean; missingFields: string[] } {
  const reading = NUMBER_READINGS[number];
  if (!reading) return { ok: false, missingFields: ['reading not found'] };
  if (reading.draft) return { ok: true, missingFields: [] };

  const requiredFields: (keyof NumberReading)[] = [
    'keywords', 'outer', 'inner', 'innerLesson',
    'strengths', 'blindspots', 'love', 'work', 'social'
  ];

  const missing = requiredFields.filter(field => {
    const value = reading[field];
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'string') return value.trim() === '';
    return !value;
  });

  return { ok: missing.length === 0, missingFields: missing };
}

/**
 * Run all validation checks.
 */
export function runAllValidations(): void {
  console.log('=== Content Module Validation ===\n');

  // Number readings
  const numCheck = validateNumberReadings();
  console.log(`Number readings keys: ${numCheck.ok ? '✅ PASS' : '❌ FAIL'}`);
  if (!numCheck.ok) console.log(`  Missing: ${numCheck.missing.join(', ')}`);

  // Grid meanings
  const gridCheck = validateGridMeanings();
  console.log(`Grid meanings keys: ${gridCheck.ok ? '✅ PASS' : '❌ FAIL'}`);
  if (!gridCheck.ok) console.log(`  Missing: ${gridCheck.missing.join(', ')}`);

  // Completeness for non-draft readings
  const allNumbers: ReadingNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
  let allComplete = true;
  for (const n of allNumbers) {
    const check = validateReadingCompleteness(n);
    if (!check.ok) {
      console.log(`Number ${n} (${NUMBER_READINGS[n]?.title}): ❌ FAIL - Missing: ${check.missingFields.join(', ')}`);
      allComplete = false;
    } else if (!NUMBER_READINGS[n].draft) {
      console.log(`Number ${n} (${NUMBER_READINGS[n]?.title}): ✅ PASS`);
    } else {
      console.log(`Number ${n} (${NUMBER_READINGS[n]?.title}): ⏳ DRAFT`);
    }
  }

  console.log(`\nOverall: ${numCheck.ok && gridCheck.ok && allComplete ? '✅ ALL CHECKS PASSED' : '❌ SOME CHECKS FAILED'}`);

  if (!numCheck.ok || !gridCheck.ok || !allComplete) {
    process.exit(1);
  }
}

// Run validations if this file is executed directly
if (require.main === module) {
  runAllValidations();
}