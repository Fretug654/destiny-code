// lunar-javascript is CommonJS; use dynamic require for client-side compatibility
let Solar: any;
let Lunar: any;

// Import utilities from readings module for contrast index
import { reduceMaster, getContrastLevel, getContrastLevelLabel, buildContrastReading, type ContrastReading } from '@/lib/readings';

if (typeof window !== 'undefined') {
  // Client side - use require
  try {
    const lunarModule = require('lunar-javascript');
    Solar = lunarModule.Solar;
    Lunar = lunarModule.Lunar;
  } catch (e) {
    console.error('Failed to load lunar-javascript:', e);
  }
} else {
  // Server side - use import
  const lunarModule = require('lunar-javascript');
  Solar = lunarModule.Solar;
  Lunar = lunarModule.Lunar;
}

export interface BirthData {
  solarDate: Date;
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  birthHour?: number; // 0-23, optional for Zi hour handling
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
}

export interface NumerologyChart {
  lifePathNumber: number;
  talentNumbers: number[];
  grid3x3: number[][];
  personalYear: number;
  numbers: {
    year: number;
    month: number;
    day: number;
    total: number;
  };
}

export interface DualChartResult {
  solar: NumerologyChart;
  lunar: NumerologyChart;
  contrastIndex: number;
  contrastInsight: string;
  shareableText: string;
  contrastReading: ContrastReading;
}

export interface DeepReportLocked {
  hiddenDestiny: string;
  energyConflictResolution: string;
  dualPersonalYearForecast: string;
}

/**
 * Reduce a number to single digit (1-9) or master numbers (11, 22, 33)
 */
function reduceToSingleOrMaster(num: number): number {
  while (num > 9 && num !== 11 && num !== 22 && num !== 33) {
    num = String(num).split('').reduce((sum, digit) => sum + parseInt(digit), 0);
  }
  return num;
}

/**
 * Calculate Life Path Number from birth date components
 */
function calculateLifePath(year: number, month: number, day: number): number {
  const yearSum = String(year).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const monthSum = String(month).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const daySum = String(day).split('').reduce((sum, d) => sum + parseInt(d), 0);
  return reduceToSingleOrMaster(yearSum + monthSum + daySum);
}

/**
 * Calculate Talent Numbers (individual components)
 */
function calculateTalentNumbers(year: number, month: number, day: number): number[] {
  return [
    reduceToSingleOrMaster(String(year).split('').reduce((sum, d) => sum + parseInt(d), 0)),
    reduceToSingleOrMaster(String(month).split('').reduce((sum, d) => sum + parseInt(d), 0)),
    reduceToSingleOrMaster(String(day).split('').reduce((sum, d) => sum + parseInt(d), 0)),
  ];
}

/**
 * Generate 3x3 Numerology Grid (Lo Shu Grid)
 */
function generate3x3Grid(year: number, month: number, day: number): number[][] {
  const allDigits = [
    ...String(year).split('').map(Number),
    ...String(month).padStart(2, '0').split('').map(Number),
    ...String(day).padStart(2, '0').split('').map(Number),
  ];

  const counts = new Array(10).fill(0);
  allDigits.forEach(d => { if (d >= 1 && d <= 9) counts[d]++; });

  // Lo Shu Grid positions:
  // 4 9 2
  // 3 5 7
  // 8 1 6
  const gridPositions = [4, 9, 2, 3, 5, 7, 8, 1, 6];
  const grid: number[][] = [[], [], []];

  gridPositions.forEach((pos, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    grid[row][col] = counts[pos];
  });

  return grid;
}

/**
 * Calculate Personal Year Number
 * @param birthMonth - Birth month (1-12)
 * @param birthDay - Birth day (1-31)
 * @param referenceYear - Year to calculate for (default: current year for display; birth year for contrast index stability)
 */
function calculatePersonalYear(birthMonth: number, birthDay: number, referenceYear: number): number {
  const referenceYearSum = String(referenceYear).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const birthMonthSum = String(birthMonth).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const birthDaySum = String(birthDay).split('').reduce((sum, d) => sum + parseInt(d), 0);
  return reduceToSingleOrMaster(referenceYearSum + birthMonthSum + birthDaySum);
}

/**
 * Calculate Personal Year for display (uses current year)
 */
function calculatePersonalYearCurrent(birthMonth: number, birthDay: number): number {
  return calculatePersonalYear(birthMonth, birthDay, new Date().getFullYear());
}

/**
 * Calculate Personal Year for contrast index (uses birth year for stability)
 */
function calculatePersonalYearForContrast(birthYear: number, birthMonth: number, birthDay: number): number {
  return calculatePersonalYear(birthMonth, birthDay, birthYear);
}

/**
 * Convert solar date to lunar date using lunar-javascript
 */
export function convertSolarToLunar(solarDate: Date, birthHour?: number): BirthData {
  const solarYear = solarDate.getFullYear();
  const solarMonth = solarDate.getMonth() + 1;
  const solarDay = solarDate.getDate();

  // Handle Zi hour (23:00-23:59) - next day in Chinese calendar
  let adjustedDate = solarDate;
  let adjustedHour = birthHour;

  if (birthHour !== undefined && birthHour >= 23) {
    // Zi hour rolls to next day
    adjustedDate = new Date(solarDate);
    adjustedDate.setDate(solarDate.getDate() + 1);
    adjustedHour = birthHour;
  }

  const solar = Solar.fromYmd(
    adjustedDate.getFullYear(),
    adjustedDate.getMonth() + 1,
    adjustedDate.getDate()
  );

  const lunar = solar.getLunar();
  const rawLunarMonth = lunar.getMonth();
  const isLeapMonth = rawLunarMonth < 0;
  const lunarMonth = Math.abs(rawLunarMonth);

  return {
    solarDate,
    solarYear,
    solarMonth,
    solarDay,
    birthHour,
    lunarYear: lunar.getYear(),
    lunarMonth,
    lunarDay: lunar.getDay(),
    isLeapMonth,
  };
}

/**
 * Generate full numerology chart for given date components
 * Uses current year for personalYear (display purposes)
 */
function generateNumerologyChart(year: number, month: number, day: number): NumerologyChart {
  const lifePathNumber = calculateLifePath(year, month, day);
  const talentNumbers = calculateTalentNumbers(year, month, day);
  const grid3x3 = generate3x3Grid(year, month, day);
  const personalYear = calculatePersonalYearCurrent(month, day);

  const yearSum = String(year).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const monthSum = String(month).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const daySum = String(day).split('').reduce((sum, d) => sum + parseInt(d), 0);

  return {
    lifePathNumber,
    talentNumbers,
    grid3x3,
    personalYear,
    numbers: {
      year: reduceToSingleOrMaster(yearSum),
      month: reduceToSingleOrMaster(monthSum),
      day: reduceToSingleOrMaster(daySum),
      total: lifePathNumber,
    },
  };
}

/**
 * Life Path Number meanings (Traditional Chinese)
 */
const LIFE_PATH_MEANINGS: Record<number, { title: string; traits: string; shadow: string }> = {
  1: { title: '領袖數', traits: '獨立、開創、自信、領導力強', shadow: '固執、孤獨、專制' },
  2: { title: '協調者', traits: '敏銳、合作、直覺、外交手腕佳', shadow: '優柔寡斷、過度敏感、依賴' },
  3: { title: '表達者', traits: '創意、樂觀、社交、藝術天賦', shadow: '膚淺、分心、情緒化' },
  4: { title: '建設者', traits: '務實、穩重、自律、執行力強', shadow: '固執、缺乏彈性、焦慮' },
  5: { title: '自由者', traits: '多變、冒險、適應力強、魅力', shadow: '不安定、逃避責任、放縱' },
  6: { title: '養育者', traits: '負責、關懷、和諧、服務精神', shadow: '犧牲自我、控制慾、擔憂' },
  7: { title: '求真者', traits: '智慧、分析、靈性、獨立思考', shadow: '孤僻、懷疑、過度分析' },
  8: { title: '掌權者', traits: '權威、豐碩、商業頭腦、實幹', shadow: '物質主義、控制、工作狂' },
  9: { title: '人道者', traits: '博愛、包容、理想主義、服務大眾', shadow: '情緒化、逃避現實、自我犧牲' },
  11: { title: '靈感大師', traits: '高度直覺、靈性覺醒、啟發他人', shadow: '焦慮、極端、壓力過大' },
  22: { title: '大建築師', traits: '宏大願景、實踐夢想、改變世界', shadow: '壓力巨大、完美主義、崩潰邊緣' },
  33: { title: '大師導師', traits: '無條件的愛、治癒、提升集體意識', shadow: '自我犧牲過度、精疲力竭、救世主情結' },
};

/**
 * Generate rich analysis copywriting for a chart
 */
function generateChartAnalysis(chart: NumerologyChart, isLunar: boolean): string {
  const lp = chart.lifePathNumber;
  const meaning = LIFE_PATH_MEANINGS[lp] || LIFE_PATH_MEANINGS[1];
  const type = isLunar ? '內在天命' : '外在性格';
  const grid = chart.grid3x3;

  // Count connections in grid
  const connections = grid.flat().filter(n => n > 0).length;
  const maxCount = Math.max(...grid.flat());

  let analysis = `## ${type}核心數字：${lp} — ${meaning.title}\n\n`;
  analysis += `<strong>核心特質</strong>：${meaning.traits}\n\n`;
  analysis += `<strong>陰影面向</strong>：${meaning.shadow}\n\n`;

  // Talent numbers
  analysis += `### 天賦數字組合\n`;
  analysis += `年柱：${chart.talentNumbers[0]} | 月柱：${chart.talentNumbers[1]} | 日柱：${chart.talentNumbers[2]}\n\n`;

  // Grid analysis
  analysis += `### 九宮格能量分佈\n`;
  const positions = ['4(謀略)', '9(理想)', '2(合作)', '3(表達)', '5(核心)', '7(智慧)', '8(權威)', '1(開創)', '6(責任)'];
  grid.forEach((row, r) => {
    row.forEach((val, c) => {
      const idx = r * 3 + c;
      if (val > 0) {
        analysis += `- ${positions[idx]}：出現 ${val} 次 ${'●'.repeat(val)}\n`;
      }
    });
  });
  analysis += `\n`;

  // Connections
  if (connections >= 7) {
    analysis += `✨ <strong>能量流通極佳</strong>：九宮格連線完整，${isLunar ? '內在潛能' : '外在表達'}無阻礙。\n\n`;
  } else if (connections >= 5) {
    analysis += `⚡ <strong>能量流通良好</strong>：主要能量通道暢通，${isLunar ? '潛意識' : '社會面具'}運作順暢。\n\n`;
  } else {
    analysis += `🔍 <strong>能量待開發</strong>：部分鍵位缺失，建議透過${isLunar ? '內觀冥想' : '社會磨練'}補足。\n\n`;
  }

  // Personal Year
  const pyMeanings: Record<number, string> = {
    1: '新開始、獨立自主、播種期',
    2: '合作關係、耐心等待、醞釀期',
    3: '創意表達、社交擴展、開花期',
    4: '穩固基礎、努力耕耘、築基期',
    5: '變化轉型、自由探索、蛻變期',
    6: '家庭責任、和諧關係、收成期',
    7: '內省成長、靈性提升、靜心期',
    8: '事業收穫、財務擴展、實現期',
    9: '完成結束、放下釋懷、轉化期',
    11: '靈性覺醒、直覺增強、啟蒙期',
    22: '大夢想啟動、宏圖展開、建構期',
    33: '大愛服務、治癒他人、奉獻期',
  };
  analysis += `### 本流年能量：${chart.personalYear} — ${pyMeanings[chart.personalYear] || '關鍵轉折期'}\n`;

  return analysis;
}

/**
 * Calculate contrast index between solar and lunar charts
 * Master numbers (11, 22, 33) are reduced to root numbers (2, 4, 6) before computing differences
 * to prevent inflated contrast indices when master numbers are present.
 * Personal Year uses birth year as reference for stability (contrast index doesn't change annually).
 */
function calculateContrastIndex(
  solar: NumerologyChart,
  lunar: NumerologyChart,
  solarBirthYear: number,
  solarBirthMonth: number,
  solarBirthDay: number,
  lunarBirthYear: number,
  lunarBirthMonth: number,
  lunarBirthDay: number
): number {
  let diff = 0;

  // Life Path difference (weight 40%) - reduce master numbers first
  const solarLP = reduceMaster(solar.lifePathNumber);
  const lunarLP = reduceMaster(lunar.lifePathNumber);
  diff += Math.abs(solarLP - lunarLP) * 0.4;

  // Talent numbers difference (weight 30%) - reduce master numbers first
  solar.talentNumbers.forEach((n, i) => {
    const solarTalent = reduceMaster(n);
    const lunarTalent = reduceMaster(lunar.talentNumbers[i]);
    diff += Math.abs(solarTalent - lunarTalent) * 0.1;
  });

  // Grid density difference (weight 20%)
  const solarDensity = solar.grid3x3.flat().filter(n => n > 0).length;
  const lunarDensity = lunar.grid3x3.flat().filter(n => n > 0).length;
  diff += Math.abs(solarDensity - lunarDensity) * 0.2;

  // Personal Year difference (weight 10%) - use birth year for stability, reduce master numbers first
  const solarPY = reduceMaster(calculatePersonalYearForContrast(solarBirthYear, solarBirthMonth, solarBirthDay));
  const lunarPY = reduceMaster(calculatePersonalYearForContrast(lunarBirthYear, lunarBirthMonth, lunarBirthDay));
  diff += Math.abs(solarPY - lunarPY) * 0.1;

  // Normalize to 0-100%
  return Math.min(100, Math.round(diff * 100 / 9));
}

/**
 * Generate contrast insight for social sharing
 * Uses four-level thresholds from readings module with neutral language
 */
function generateContrastInsight(solar: NumerologyChart, lunar: NumerologyChart, index: number): string {
  const solarLp = solar.lifePathNumber;
  const lunarLp = lunar.lifePathNumber;

  const solarMeaning = LIFE_PATH_MEANINGS[solarLp]?.title || '未知';
  const lunarMeaning = LIFE_PATH_MEANINGS[lunarLp]?.title || '未知';

  const level = getContrastLevel(index);
  const levelLabel = getContrastLevelLabel(level);

  // Check if same life path numbers (true resonance)
  const sameLifePath = solarLp === lunarLp;

  let insight = '';

  if (level === 'high') {
    insight = `🌗 高反差（${index}%）：外在是「${solarMeaning}」，內心卻藏著「${lunarMeaning}」。你在社交場合與獨處時展現不同面向，這種張力是你的特質。`;
  } else if (level === 'medium') {
    insight = `☯️ 中度反差（${index}%）：外在「${solarMeaning}」與內在「${lunarMeaning}」有落差，也能互補。雙重性讓你擁有多樣的應對方式。`;
  } else if (level === 'mild') {
    insight = `⚖️ 輕度反差（${index}%）：外在「${solarMeaning}」與內在「${lunarMeaning}」較接近，內外一致性不錯。`;
  } else { // low
    if (sameLifePath) {
      insight = `✨ 低反差（${index}%）：外在「${solarMeaning}」與內在「${lunarMeaning}」相同，內外一致。`;
    } else {
      insight = `✨ 低反差（${index}%）：外在「${solarMeaning}」與內在「${lunarMeaning}」較接近，內外一致性不錯。`;
    }
  }

  return insight;
}

/**
 * Generate shareable text for social media
 * Uses four-level thresholds from readings module
 */
function generateShareableText(solar: NumerologyChart, lunar: NumerologyChart, index: number): string {
  const solarTitle = LIFE_PATH_MEANINGS[solar.lifePathNumber]?.title || '';
  const lunarTitle = LIFE_PATH_MEANINGS[lunar.lifePathNumber]?.title || '';

  const level = getContrastLevel(index);

  // Taglines based on new four levels
  const taglines: Record<string, string> = {
    high: '「世人看見的我，不是真正的我。」',
    medium: '「雙面人生，雙倍智慧。」',
    mild: '「內外有別，各有所長。」',
    low: '「表裡如一，內外合一。」',
  };

  return `🔮 天命密碼測試結果
外在命格：${solar.lifePathNumber} ${solarTitle}
內在天命：${lunar.lifePathNumber} ${lunarTitle}
內外反差指數：${index}%

${taglines[level]}

#天命密碼 #數字命理 #雙曆命理 #自我覺察`;
}

/**
 * Generate locked deep report content (preview for paywall)
 */
function generateDeepReportPreview(solar: NumerologyChart, lunar: NumerologyChart, birthData: BirthData): DeepReportLocked {
  // Hidden Destiny - based on lunar chart unique aspects
  const hiddenDestiny = `基於您的農曆 ${birthData.lunarYear}年${birthData.lunarMonth}月${birthData.lunarDay}日${birthData.isLeapMonth ? '（閏月）' : ''}，您的隱藏天命數字 <strong>${lunar.lifePathNumber}（${LIFE_PATH_MEANINGS[lunar.lifePathNumber]?.title || ''})</strong> 揭示了靈魂層面的核心課題：${LIFE_PATH_MEANINGS[lunar.lifePathNumber]?.traits || ''}。這是您跨越輪迴帶來的靈魂契約，只有在深度內觀或重大生命轉折時才會顯現。`;

  // Energy Conflict Resolution
  const solarTitle = LIFE_PATH_MEANINGS[solar.lifePathNumber]?.title || '';
  const lunarTitle = LIFE_PATH_MEANINGS[lunar.lifePathNumber]?.title || '';
  const energyConflict = `陽曆「${solarTitle}」與陰曆「${lunarTitle}」產生的能量張力，會在特定流年、流月被激活。化解關鍵在於：承認雙重性、建立儀式性切換（如冥想/寫作/運動）、並在衝突爆發前預設「緩衝帶」。完整報告包含 12 個具體化解場景與對應咒語/行動指南。`;

  // Dual Personal Year Forecast
  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;
  const dualForecast = `今年（${currentYear}年）陽曆流年 <strong>${solar.personalYear}</strong> 與陰曆流年 <strong>${lunar.personalYear}</strong> ${solar.personalYear === lunar.personalYear ? '完美共振' : '形成張力'}，${solar.personalYear === lunar.personalYear ? '事半功倍，把握機會' : '需謹慎平衡內外需求'}。明年（${nextYear}年）雙流年將轉為 <strong>${calculatePersonalYearForYear(solar.numbers.month, solar.numbers.day, nextYear)}</strong> 與 <strong>${calculatePersonalYearForYear(lunar.numbers.month, lunar.numbers.day, nextYear)}</strong>，完整報告含逐月能量曆與關鍵決策窗口。`;

  return {
    hiddenDestiny,
    energyConflictResolution: energyConflict,
    dualPersonalYearForecast: dualForecast,
  };
}

/**
 * Main calculation function - entry point
 */
export function calculateDualDestiny(
  solarDate: Date,
  birthHour?: number
): DualChartResult & { birthData: BirthData; deepReportPreview: DeepReportLocked } {
  // Convert solar to lunar
  const birthData = convertSolarToLunar(solarDate, birthHour);

  // Generate solar (Gregorian) chart
  const solarChart = generateNumerologyChart(
    birthData.solarYear,
    birthData.solarMonth,
    birthData.solarDay
  );

  // Generate lunar chart
  const lunarChart = generateNumerologyChart(
    birthData.lunarYear,
    birthData.lunarMonth,
    birthData.lunarDay
  );

  // Calculate contrast (using birth year for personal year stability)
  const contrastIndex = calculateContrastIndex(
    solarChart,
    lunarChart,
    birthData.solarYear,
    birthData.solarMonth,
    birthData.solarDay,
    birthData.lunarYear,
    birthData.lunarMonth,
    birthData.lunarDay
  );
  const contrastInsight = generateContrastInsight(solarChart, lunarChart, contrastIndex);
  const shareableText = generateShareableText(solarChart, lunarChart, contrastIndex);
  const contrastReading = buildContrastReading(
    solarChart.lifePathNumber,
    lunarChart.lifePathNumber,
    contrastIndex
  );

  // Generate deep report preview
  const deepReportPreview = generateDeepReportPreview(solarChart, lunarChart, birthData);

  return {
    solar: solarChart,
    lunar: lunarChart,
    contrastIndex,
    contrastInsight,
    shareableText,
    contrastReading,
    birthData,
    deepReportPreview,
  };
}

/**
 * Helper: Calculate personal year for any year
 */
function calculatePersonalYearForYear(birthMonth: number, birthDay: number, targetYear: number): number {
  const yearSum = String(targetYear).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const monthSum = String(birthMonth).split('').reduce((sum, d) => sum + parseInt(d), 0);
  const daySum = String(birthDay).split('').reduce((sum, d) => sum + parseInt(d), 0);
  return reduceToSingleOrMaster(yearSum + monthSum + daySum);
}

export { reduceToSingleOrMaster, calculateLifePath, calculatePersonalYearForYear };