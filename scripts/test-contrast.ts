/**
 * Test script to verify contrast index calculations with master number reduction
 * Run with: npx tsx scripts/test-contrast.ts
 */

import { calculateDualDestiny } from '../src/utils/destinyCalculator';

// Test cases from Round 3 acceptance criteria (birth hour = 12)
const testCases = [
  { date: '1990-05-15', expected: 34, desc: '無大師數' },
  { date: '2001-11-23', expected: 26, desc: '無大師數' },
  { date: '1972-08-19', expected: 4, desc: '無大師數' },
  { date: '1999-12-31', expected: 9, desc: '無大師數' },
  { date: '1985-02-04', expected: 20, desc: '外在 11/內在 4 (原 60%)' },
  { date: '2008-06-06', expected: 34, desc: '22/9 (原 79%)' },
  { date: '1950-07-29', expected: 24, desc: '33/9 (原 100%)' },
  { date: '1950-01-05', expected: 27, desc: '3/33 (原 100%)' },
];

console.log('=== Contrast Index Test (Birth Hour: 12) ===\n');

let allPassed = true;

for (const tc of testCases) {
  const date = new Date(tc.date + 'T12:00:00');
  const result = calculateDualDestiny(date, 12);

  const actual = result.contrastIndex;
  const passed = actual === tc.expected;
  const status = passed ? '✅' : '❌';

  console.log(`${status} ${tc.date} (${tc.desc})`);
  console.log(`   外在 LP: ${result.solar.lifePathNumber}, 內在 LP: ${result.lunar.lifePathNumber}`);
  console.log(`   預期: ${tc.expected}%, 實際: ${actual}% ${passed ? '' : '(不符)'}`);
  console.log('');

  if (!passed) allPassed = false;
}

console.log('=== Summary ===');
console.log(allPassed ? '✅ All tests passed!' : '❌ Some tests failed');

if (!allPassed) {
  process.exit(1);
}