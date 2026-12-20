import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { calculateYearlyForecast, YearlyForecast } from '../src/utils/yearlyForecast';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, label: string): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${label}: expected ${e}, got ${a}`);
  }
}

function validateYearlyForecast(f: YearlyForecast, label: string): void {
  assert(typeof f.year === 'number', `${label}: year`);
  assert(f.personalYear >= 1 && f.personalYear <= 9, `${label}: personalYear 1-9`);
  assert(!Number.isNaN(f.personalYear), `${label}: personalYear not NaN`);
  assert(typeof f.themeTitle === 'string' && f.themeTitle.length > 0, `${label}: themeTitle`);
  assert(typeof f.summary === 'string' && f.summary.length > 0, `${label}: summary`);
  assert(typeof f.careerTip === 'string' && f.careerTip.length > 0, `${label}: careerTip`);
  assert(typeof f.loveTip === 'string' && f.loveTip.length > 0, `${label}: loveTip`);
  assert(typeof f.healthTip === 'string' && f.healthTip.length > 0, `${label}: healthTip`);
  assert(f.months.length === 12, `${label}: 12 months`);
  for (let i = 0; i < f.months.length; i++) {
    const m = f.months[i];
    assert(m.month === i + 1, `${label}: month order ${i + 1}`);
    assert(m.personalMonth >= 1 && m.personalMonth <= 9, `${label}: personalMonth ${m.month}`);
    assert(!Number.isNaN(m.personalMonth), `${label}: personalMonth NaN`);
    assert(m.stars >= 1 && m.stars <= 5, `${label}: stars ${m.month}`);
    assert(typeof m.keyword === 'string' && m.keyword.length > 0, `${label}: keyword ${m.month}`);
    assert(typeof m.tip === 'string' && m.tip.length > 0, `${label}: tip ${m.month}`);
    assert(m.tip.length <= 30, `${label}: tip length ${m.month}`);
  }
  for (const b of f.bestMonths) {
    assert(!f.carefulMonths.includes(b), `${label}: best/careful overlap month ${b}`);
  }
}

function runTests(): void {
  console.log('Running yearly forecast tests...');

  // (a) Deterministic JSON for same input
  console.log('\nTest (a): Deterministic');
  const r1 = calculateDualDestiny(new Date('1990-05-15T00:00:00'), 12);
  const y1 = calculateYearlyForecast(r1, 2026);
  const y2 = calculateYearlyForecast(r1, 2026);
  assertEqual(y1, y2, 'YearlyForecast deterministic');
  console.log('  ✓ Deep-equal outputs');

  // (b) 1985-02-04 year 2026 vs 2027 -> different personalYear
  console.log('\nTest (b): Different years');
  const r2 = calculateDualDestiny(new Date('1985-02-04T00:00:00'), 12);
  const y26 = calculateYearlyForecast(r2, 2026);
  const y27 = calculateYearlyForecast(r2, 2027);
  assert(y26.personalYear !== y27.personalYear, `personalYear should differ: ${y26.personalYear} vs ${y27.personalYear}`);
  console.log(`  ✓ 2026 PY=${y26.personalYear}, 2027 PY=${y27.personalYear}`);

  // (c) 12 months in order, personalMonth 1..9, stars 1..5, no NaN
  console.log('\nTest (c): Month structure');
  validateYearlyForecast(y26, '1985-2026');
  console.log('  ✓ 12 months valid');

  // (d) best/careful do not overlap, all strings non-empty for 5 birthdays x years 2026-2028
  console.log('\nTest (d): 5 birthdays x 2026-2028');
  const birthdays = ['1990-05-15', '1985-02-04', '2001-11-23', '1972-08-19', '1950-07-29'];
  for (const bd of birthdays) {
    const r = calculateDualDestiny(new Date(bd + 'T00:00:00'), 12);
    for (const yr of [2026, 2027, 2028]) {
      const f = calculateYearlyForecast(r, yr);
      validateYearlyForecast(f, `${bd}@${yr}`);
    }
  }
  console.log('  ✓ All combinations valid');

  console.log('\nAll yearly tests passed!');
}

runTests();