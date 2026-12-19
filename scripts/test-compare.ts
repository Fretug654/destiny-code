import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { compareDualCharts, parseBirthDateParam, CompareResult } from '../src/utils/compareCalculator';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function validateResult(result: CompareResult, label: string): void {
  assert(Number.isInteger(result.surfaceScore) && result.surfaceScore >= 0 && result.surfaceScore <= 100,
    `${label}: surfaceScore must be 0-100 integer, got ${result.surfaceScore}`);
  assert(Number.isInteger(result.innerScore) && result.innerScore >= 0 && result.innerScore <= 100,
    `${label}: innerScore must be 0-100 integer, got ${result.innerScore}`);
  assert(Number.isInteger(result.contrastGap) && result.contrastGap >= 0,
    `${label}: contrastGap must be non-negative integer, got ${result.contrastGap}`);
  assert(Number.isInteger(result.overallScore) && result.overallScore >= 0 && result.overallScore <= 100,
    `${label}: overallScore must be 0-100 integer, got ${result.overallScore}`);
  assert(typeof result.levelLabel === 'string' && result.levelLabel.length > 0,
    `${label}: levelLabel must be non-empty string`);
  assert(Array.isArray(result.strengths) && result.strengths.length === 2,
    `${label}: strengths must be array of 2 strings, got ${JSON.stringify(result.strengths)}`);
  assert(result.strengths.every(s => typeof s === 'string' && s.length > 0),
    `${label}: strengths items must be non-empty strings`);
  assert(Array.isArray(result.watchOuts) && result.watchOuts.length === 2,
    `${label}: watchOuts must be array of 2 strings, got ${JSON.stringify(result.watchOuts)}`);
  assert(result.watchOuts.every(s => typeof s === 'string' && s.length > 0),
    `${label}: watchOuts items must be non-empty strings`);
  assert(typeof result.goldenLine === 'string' && result.goldenLine.length > 0,
    `${label}: goldenLine must be non-empty string`);
}

async function runTests(): Promise<void> {
  console.log('Running compare tests...');

  // (a) Identical birthdays
  console.log('\nTest (a): Identical birthdays');
  const a1 = calculateDualDestiny(new Date('1990-05-15'), 12);
  const a2 = calculateDualDestiny(new Date('1990-05-15'), 12);
  const r1 = compareDualCharts(a1, a2);
  validateResult(r1, 'Identical birthdays');
  assert(r1.contrastGap === 0, 'Identical birthdays: contrastGap should be 0');
  assert(r1.overallScore >= 85, `Identical birthdays: overallScore should be >= 85, got ${r1.overallScore}`);
  console.log('  ✓ contrastGap === 0, overallScore >= 85');

  // (b) 1985-02-04 vs 1990-05-15
  console.log('\nTest (b): 1985-02-04 vs 1990-05-15');
  const b1 = calculateDualDestiny(new Date('1985-02-04'), 12);
  const b2 = calculateDualDestiny(new Date('1990-05-15'), 12);
  const r2 = compareDualCharts(b1, b2);
  validateResult(r2, '1985-02-04 vs 1990-05-15');
  console.log(`  ✓ surfaceScore=${r2.surfaceScore}, innerScore=${r2.innerScore}, overallScore=${r2.overallScore}`);
  console.log(`  ✓ strengths=${r2.strengths.length}, watchOuts=${r2.watchOuts.length}, goldenLine=${r2.goldenLine.length} chars`);

  // (c) Master-number birthday vs single-digit birthday
  console.log('\nTest (c): Master-number vs single-digit birthday');
  // 1985-02-04 has life path 11 (master), 1990-05-15 has life path 6
  const c1 = calculateDualDestiny(new Date('1985-02-04'), 12);
  const c2 = calculateDualDestiny(new Date('1990-05-15'), 12);
  const r3 = compareDualCharts(c1, c2);
  validateResult(r3, 'Master vs single-digit');
  assert(!Number.isNaN(r3.surfaceScore), 'Master vs single-digit: surfaceScore should not be NaN');
  assert(!Number.isNaN(r3.innerScore), 'Master vs single-digit: innerScore should not be NaN');
  assert(!Number.isNaN(r3.overallScore), 'Master vs single-digit: overallScore should not be NaN');
  console.log('  ✓ No NaN scores, valid integers');

  // (d) parseBirthDateParam validation
  console.log('\nTest (d): parseBirthDateParam validation');
  assert(parseBirthDateParam('1985-02-04') === '1985-02-04', 'Should accept valid date');
  assert(parseBirthDateParam('1800-01-01') === null, 'Should reject year < 1900');
  assert(parseBirthDateParam('2099-01-01') === null, 'Should reject future year');
  assert(parseBirthDateParam('2020-02-30') === null, 'Should reject invalid date (Feb 30)');
  assert(parseBirthDateParam('abc') === null, 'Should reject non-date string');
  assert(parseBirthDateParam(null) === null, 'Should reject null');
  assert(parseBirthDateParam('2020-13-01') === null, 'Should reject invalid month');
  assert(parseBirthDateParam('2020-00-01') === null, 'Should reject zero month');
  assert(parseBirthDateParam('2020-01-00') === null, 'Should reject zero day');
  console.log('  ✓ All parseBirthDateParam cases pass');

  console.log('\n✅ All compare tests passed!');
}

runTests().catch(err => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});