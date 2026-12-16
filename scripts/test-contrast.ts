/**
 * Test script to verify contrast index calculations with master number reduction
 * Run with: npx tsx scripts/test-contrast.ts
 *
 * Note: Expected values updated in Round 4 due to personal year reference change
 * (from current year 2026 to birth year for contrast index stability)
 */

import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { getContrastLevel, getContrastLevelLabel, ContrastLevel } from '../src/lib/readings';

// Test cases from Round 3/4 acceptance criteria (birth hour = 12)
// Expected indices updated in Round 4: personal year uses birth year for contrast stability
const testCases: Array<{ date: string; expectedIndex: number; expectedLevel: ContrastLevel; desc: string }> = [
  { date: '1990-05-15', expectedIndex: 34, expectedLevel: 'medium', desc: '無大師數' },
  { date: '2001-11-23', expectedIndex: 22, expectedLevel: 'mild', desc: '無大師數' },
  { date: '1972-08-19', expectedIndex: 4, expectedLevel: 'low', desc: '無大師數' },
  { date: '1999-12-31', expectedIndex: 9, expectedLevel: 'low', desc: '無大師數' },
  { date: '1985-02-04', expectedIndex: 16, expectedLevel: 'mild', desc: '外在 11/內在 4 (原 60%)' },
  { date: '2008-06-06', expectedIndex: 34, expectedLevel: 'medium', desc: '22/9 (原 79%)' },
  { date: '1950-07-29', expectedIndex: 24, expectedLevel: 'mild', desc: '33/9 (原 100%)' },
  { date: '1950-01-05', expectedIndex: 24, expectedLevel: 'mild', desc: '3/33 (原 100%)' },
];

console.log('=== Contrast Index & Level Test (Birth Hour: 12) ===\n');

let allPassed = true;

for (const tc of testCases) {
  const date = new Date(tc.date + 'T12:00:00');
  const result = calculateDualDestiny(date, 12);

  const actualIndex = result.contrastIndex;
  const actualLevel = getContrastLevel(actualIndex);
  const actualLabel = getContrastLevelLabel(actualLevel);

  const indexPassed = actualIndex === tc.expectedIndex;
  const levelPassed = actualLevel === tc.expectedLevel;
  const passed = indexPassed && levelPassed;
  const status = passed ? '✅' : '❌';

  console.log(`${status} ${tc.date} (${tc.desc})`);
  console.log(`   外在 LP: ${result.solar.lifePathNumber}, 內在 LP: ${result.lunar.lifePathNumber}`);
  console.log(`   指數 - 預期: ${tc.expectedIndex}%, 實際: ${actualIndex}% ${indexPassed ? '' : '(不符)'}`);
  console.log(`   等級 - 預期: ${tc.expectedLevel} (${getContrastLevelLabel(tc.expectedLevel)}), 實際: ${actualLevel} (${actualLabel}) ${levelPassed ? '' : '(不符)'}`);
  console.log('');

  if (!passed) allPassed = false;
}

console.log('=== Summary ===');
console.log(allPassed ? '✅ All tests passed!' : '❌ Some tests failed');

if (!allPassed) {
  process.exit(1);
}