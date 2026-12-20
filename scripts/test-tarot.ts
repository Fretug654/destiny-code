import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { drawDailyTarot, DailyTarot } from '../src/utils/tarotCalculator';
import { TAROT_CARDS } from '../src/lib/tarotCards';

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

function validateDailyTarot(t: DailyTarot, label: string): void {
  assert(typeof t.dateLabel === 'string' && t.dateLabel.length > 0, `${label}: dateLabel non-empty`);
  assert(t.card && typeof t.card.id === 'number', `${label}: card.id`);
  assert(t.card.id >= 0 && t.card.id <= 21, `${label}: card.id in 0..21`);
  assert(!Number.isNaN(t.card.id), `${label}: card.id not NaN`);
  assert(typeof t.card.name === 'string' && t.card.name.length > 0, `${label}: card.name`);
  assert(typeof t.card.nameEn === 'string' && t.card.nameEn.length > 0, `${label}: card.nameEn`);
  assert(Array.isArray(t.card.keywords) && t.card.keywords.length === 3, `${label}: keywords length 3`);
  for (const k of t.card.keywords) {
    assert(typeof k === 'string' && k.length > 0, `${label}: keyword non-empty`);
  }
  assert(typeof t.card.message === 'string' && t.card.message.length > 0, `${label}: message`);
  assert(typeof t.card.action === 'string' && t.card.action.length > 0, `${label}: action`);
  assert(['love', 'career', 'self'].includes(t.theme), `${label}: theme valid`);
  assert(typeof t.note === 'string' && t.note.length > 0, `${label}: note non-empty`);
}

function runTests(): void {
  console.log('Running tarot tests...');

  // (a) Same birthday + same date -> identical JSON
  console.log('\nTest (a): Deterministic - same birthday, same date');
  const baseDate = new Date('1990-05-15T00:00:00');
  const refDate = new Date('2026-12-20T00:00:00');
  const r1 = calculateDualDestiny(baseDate, 12);
  const t1 = drawDailyTarot(r1, refDate);
  const t2 = drawDailyTarot(r1, refDate);
  assertEqual(t1, t2, 'DailyTarot deterministic');
  console.log('  ✓ Deep-equal outputs for same inputs');

  // (b) 1985-02-04 over 30 consecutive days -> at least 8 distinct cards
  console.log('\nTest (b): 30 days spread for 1985-02-04');
  const r2 = calculateDualDestiny(new Date('1985-02-04T00:00:00'), 12);
  const cardIds = new Set<number>();
  for (let i = 0; i < 30; i++) {
    const d = new Date('2026-01-01T00:00:00');
    d.setDate(d.getDate() + i);
    const draw = drawDailyTarot(r2, d);
    cardIds.add(draw.card.id);
  }
  assert(cardIds.size >= 8, `expected >= 8 distinct cards, got ${cardIds.size}`);
  console.log(`  ✓ ${cardIds.size} distinct cards over 30 days`);

  // (c) 22 cards, ids 0..21 unique, all strings non-empty, keywords length 3
  console.log('\nTest (c): TAROT_CARDS data integrity');
  assert(TAROT_CARDS.length === 22, `expected 22 cards, got ${TAROT_CARDS.length}`);
  const ids = new Set<number>();
  for (const card of TAROT_CARDS) {
    assert(card.id >= 0 && card.id <= 21, `card id ${card.id} out of range`);
    assert(!ids.has(card.id), `duplicate id ${card.id}`);
    ids.add(card.id);
    assert(card.keywords.length === 3, `card ${card.id} keywords length`);
    assert(card.message.length > 0 && card.action.length > 0, `card ${card.id} strings`);
    assert(card.message.length <= 40, `card ${card.id} message > 40 chars: ${card.message.length}`);
    assert(card.action.length <= 25, `card ${card.id} action > 25 chars: ${card.action.length}`);
  }
  console.log('  ✓ 22 unique cards 0..21, field constraints ok');

  // (d) 5 birthdays x 5 dates: index in 0..21, no NaN, note non-empty
  console.log('\nTest (d): 5 birthdays x 5 dates');
  const birthdays = ['1990-05-15', '1985-02-04', '2001-11-23', '1972-08-19', '1950-07-29'];
  const dates = ['2026-12-19', '2026-12-20', '2026-12-21', '2027-01-01', '2027-06-15'];
  for (const bd of birthdays) {
    const r = calculateDualDestiny(new Date(bd + 'T00:00:00'), 12);
    for (const dt of dates) {
      const ref = new Date(dt + 'T00:00:00');
      const t = drawDailyTarot(r, ref);
      validateDailyTarot(t, `${bd}@${dt}`);
    }
  }
  console.log('  ✓ All combinations valid');

  console.log('\nAll tarot tests passed!');
}

runTests();