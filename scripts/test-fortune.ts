import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { calculateDailyFortune, calculateMonthlyFortune, DailyFortune, MonthlyFortune } from '../src/utils/fortuneCalculator';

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

function validateDailyFortune(f: DailyFortune, label: string): void {
  assert(typeof f.dateLabel === 'string' && f.dateLabel.length > 0, `${label}: dateLabel non-empty`);
  assert(Number.isInteger(f.personalDay) && f.personalDay >= 1 && f.personalDay <= 9, `${label}: personalDay 1-9`);
  assert(Number.isInteger(f.energyScore) && f.energyScore >= 60 && f.energyScore <= 98, `${label}: energyScore 60-98`);
  assert(typeof f.themeTitle === 'string' && f.themeTitle.length > 0, `${label}: themeTitle non-empty`);
  assert(typeof f.outerAdvice === 'string' && f.outerAdvice.length > 0, `${label}: outerAdvice non-empty`);
  assert(typeof f.innerAdvice === 'string' && f.innerAdvice.length > 0, `${label}: innerAdvice non-empty`);
  assert(typeof f.luckyColor === 'string' && f.luckyColor.length > 0, `${label}: luckyColor non-empty`);
  assert(Number.isInteger(f.luckyNumber) && f.luckyNumber >= 1 && f.luckyNumber <= 9, `${label}: luckyNumber 1-9`);
  assert(typeof f.luckyAction === 'string' && f.luckyAction.length > 0, `${label}: luckyAction non-empty`);
}

function validateMonthlyFortune(f: MonthlyFortune, label: string): void {
  assert(typeof f.monthLabel === 'string' && f.monthLabel.length > 0, `${label}: monthLabel non-empty`);
  assert(Number.isInteger(f.personalMonth) && f.personalMonth >= 1 && f.personalMonth <= 9, `${label}: personalMonth 1-9`);
  assert(typeof f.themeTitle === 'string' && f.themeTitle.length > 0, `${label}: themeTitle non-empty`);
  assert(typeof f.summary === 'string' && f.summary.length > 0, `${label}: summary non-empty`);
  assert(typeof f.careerTip === 'string' && f.careerTip.length > 0, `${label}: careerTip non-empty`);
  assert(typeof f.loveTip === 'string' && f.loveTip.length > 0, `${label}: loveTip non-empty`);
  assert(typeof f.reminder === 'string' && f.reminder.length > 0, `${label}: reminder non-empty`);
}

async function runTests(): Promise<void> {
  console.log('Running fortune tests...');

  // (a) Same birthday + same date -> deep-equal outputs
  console.log('\nTest (a): Deterministic - same birthday, same date');
  const baseDate = new Date('1990-05-15T00:00:00');
  const refDate = new Date('2026-12-19T00:00:00');
  const r1 = calculateDualDestiny(baseDate, 12);
  const d1 = calculateDailyFortune(r1, refDate);
  const d2 = calculateDailyFortune(r1, refDate);
  assertEqual(d1, d2, 'DailyFortune deterministic');
  const m1 = calculateMonthlyFortune(r1, refDate);
  const m2 = calculateMonthlyFortune(r1, refDate);
  assertEqual(m1, m2, 'MonthlyFortune deterministic');
  console.log('  ✓ Deep-equal outputs for same inputs');

  // (b) 1985-02-04 on 2026-12-19 vs 2026-12-20 -> different personalDay
  console.log('\nTest (b): Different dates yield different personalDay');
  const r2 = calculateDualDestiny(new Date('1985-02-04T00:00:00'), 12);
  const d19 = calculateDailyFortune(r2, new Date('2026-12-19T00:00:00'));
  const d20 = calculateDailyFortune(r2, new Date('2026-12-20T00:00:00'));
  assert(d19.personalDay !== d20.personalDay, `personalDay should differ: ${d19.personalDay} vs ${d20.personalDay}`);
  console.log(`  ✓ 19->${d19.personalDay}, 20->${d20.personalDay}`);

  // (c) Master birthday 1950-07-29: personalDay/personalMonth in 1..9, energyScore 60..98, no NaN
  console.log('\nTest (c): Master birthday (1950-07-29)');
  const r3 = calculateDualDestiny(new Date('1950-07-29T00:00:00'), 12);
  const d3 = calculateDailyFortune(r3, new Date('2026-12-19T00:00:00'));
  const m3 = calculateMonthlyFortune(r3, new Date('2026-12-19T00:00:00'));
  validateDailyFortune(d3, 'Master birthday daily');
  validateMonthlyFortune(m3, 'Master birthday monthly');
  assert(!Number.isNaN(d3.personalDay), 'daily personalDay not NaN');
  assert(!Number.isNaN(d3.energyScore), 'daily energyScore not NaN');
  assert(!Number.isNaN(m3.personalMonth), 'monthly personalMonth not NaN');
  console.log(`  ✓ personalDay=${d3.personalDay}, energyScore=${d3.energyScore}, personalMonth=${m3.personalMonth}`);

  // (d) All string fields non-empty for 5 different birthdays x 3 dates
  console.log('\nTest (d): 5 birthdays x 3 dates all non-empty');
  const birthdays = [
    '1990-05-15',
    '1985-02-04',
    '2001-11-23',
    '1972-08-19',
    '1950-07-29',
  ];
  const dates = [
    '2026-12-19',
    '2026-12-20',
    '2026-12-21',
  ];
  let count = 0;
  for (const bd of birthdays) {
    const r = calculateDualDestiny(new Date(bd + 'T00:00:00'), 12);
    for (const dt of dates) {
      const ref = new Date(dt + 'T00:00:00');
      const d = calculateDailyFortune(r, ref);
      const m = calculateMonthlyFortune(r, ref);
      validateDailyFortune(d, `${bd}@${dt} daily`);
      validateMonthlyFortune(m, `${bd}@${dt} monthly`);
      count++;
    }
  }
  console.log(`  ✓ ${count} combinations all have non-empty string fields`);

  console.log('\n✅ All fortune tests passed!');
}

runTests().catch(err => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});