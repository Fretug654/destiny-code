import { DualChartResult } from '@/utils/destinyCalculator';
import { NUMBER_READINGS, ReadingNumber, reduceMaster } from '@/lib/readings';

/** Parse and validate a YYYY-MM-DD birth date string */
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

export interface CompareResult {
  surfaceScore: number;
  innerScore: number;
  contrastGap: number;
  overallScore: number;
  levelLabel: string;
  strengths: string[];
  watchOuts: string[];
  goldenLine: string;
}

/** Compute pair harmony score between two numbers (0-100) */
function pairHarmony(a: number, b: number, gridA: number[][], gridB: number[][]): number {
  const ra = reduceMaster(a);
  const rb = reduceMaster(b);
  const d = Math.abs(ra - rb);

  // Base score from root number distance
  let baseScore: number;
  if (d === 0) {
    baseScore = 92; // Same root
  } else if (
    (ra === 1 && rb === 2) || (ra === 2 && rb === 1) ||
    (ra === 3 && rb === 6) || (ra === 6 && rb === 3) ||
    (ra === 4 && rb === 8) || (ra === 8 && rb === 4) ||
    (ra === 5 && rb === 7) || (ra === 7 && rb === 5) ||
    (ra === 2 && rb === 9) || (ra === 9 && rb === 2)
  ) {
    baseScore = 88; // Complementary pairs
  } else if (d === 1) {
    baseScore = 85;
  } else if (d === 2) {
    baseScore = 82;
  } else if (d === 3) {
    baseScore = 78;
  } else if (d === 4) {
    baseScore = 72;
  } else if (d === 5) {
    baseScore = 65;
  } else if (d === 6) {
    baseScore = 60;
  } else if (d === 7) {
    baseScore = 58;
  } else {
    baseScore = 55;
  }

  // Grid overlap bonus (shared filled cells in 3x3 grid)
  let sharedCells = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (gridA[i][j] > 0 && gridB[i][j] > 0) {
        sharedCells++;
      }
    }
  }
  const gridBonus = Math.min(10, sharedCells * 2); // Up to +10

  return Math.min(100, baseScore + gridBonus);
}

export function compareDualCharts(personA: DualChartResult, personB: DualChartResult): CompareResult {
  // Surface harmony (solar charts)
  const surfaceScore = pairHarmony(
    personA.solar.lifePathNumber,
    personB.solar.lifePathNumber,
    personA.solar.grid3x3,
    personB.solar.grid3x3
  );

  // Inner harmony (lunar charts)
  const innerScore = pairHarmony(
    personA.lunar.lifePathNumber,
    personB.lunar.lifePathNumber,
    personA.lunar.grid3x3,
    personB.lunar.grid3x3
  );

  // Contrast gap
  const contrastGap = Math.abs(personA.contrastIndex - personB.contrastIndex);

  // Overall score
  const overallScore = Math.max(0, Math.min(100, Math.round(
    surfaceScore * 0.35 + innerScore * 0.45 + Math.max(0, 100 - contrastGap) * 0.20
  )));

  // Level label
  let levelLabel: string;
  if (overallScore >= 80) levelLabel = '靈魂共振';
  else if (overallScore >= 65) levelLabel = '互補合拍';
  else if (overallScore >= 50) levelLabel = '磨合生花';
  else levelLabel = '高張力碰撞';

  // Get titles from NUMBER_READINGS
  const aOuterTitle = NUMBER_READINGS[personA.solar.lifePathNumber as ReadingNumber]?.title || '';
  const aInnerTitle = NUMBER_READINGS[personA.lunar.lifePathNumber as ReadingNumber]?.title || '';
  const bOuterTitle = NUMBER_READINGS[personB.solar.lifePathNumber as ReadingNumber]?.title || '';
  const bInnerTitle = NUMBER_READINGS[personB.lunar.lifePathNumber as ReadingNumber]?.title || '';

  // Strengths (2 items)
  const strengths: string[] = [
    `你們的外在性格（${aOuterTitle} & ${bOuterTitle}）${surfaceScore >= 75 ? '自然合拍' : '互有補足'}，社交場合能輕鬆共鳴。`,
    `內在天命（${aInnerTitle} & ${bInnerTitle}）${innerScore >= 75 ? '深度共振' : '形成互補'}，長期相處能互相療癒核心需求。`,
  ];

  // Watch-outs (2 items)
  const watchOuts: string[] = [
    `反差指數落差 ${contrastGap} 分，${contrastGap > 30 ? '兩人節奏差異大' : '雙方內外張力不同步'}，需主動溝通預期。`,
    `${aOuterTitle} 的外在驅動力與 ${bInnerTitle} 的內在渴望${surfaceScore < 65 || innerScore < 65 ? '易產生拉扯' : '需注意節奏把控'}，避免誤解積累。`,
  ];

  // Golden line
  const goldenLine = `你是 ${aOuterTitle}，我是 ${bInnerTitle}，外在${surfaceScore >= 70 ? '同頻' : '互補'}、內在${innerScore >= 70 ? '共振' : '互補'}，${overallScore >= 65 ? '註定合拍' : '值得磨合'}的一對。`;

  return {
    surfaceScore,
    innerScore,
    contrastGap,
    overallScore,
    levelLabel,
    strengths,
    watchOuts,
    goldenLine,
  };
}