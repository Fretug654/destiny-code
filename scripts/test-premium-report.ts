import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { calculateYearlyForecast } from '../src/utils/yearlyForecast';
import {
  buildMonthlyThirdSentence,
  buildPremiumDepthReport,
  lunarPersonalMonth,
  premiumReportToHtml,
  premiumReportToMarkdown,
} from '../src/lib/premiumReport';
import { getContrastLevel, type ContrastLevel } from '../src/lib/readings';
import {
  firstSentence,
  getConflictPairScript,
  listConflictPairKeys,
} from '../src/lib/innerOuterConflict';
import { NUMBER_READINGS, reduceMaster, type ReadingNumber } from '../src/lib/readings';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function collectSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？])/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 12);
}

function paidCorpus(result: ReturnType<typeof calculateDualDestiny>): string {
  const report = buildPremiumDepthReport(result);
  return [
    report.summary,
    ...report.conflict.body,
    ...report.love.body,
    ...report.career.body,
    ...report.wealth.body,
    report.yearly2027.preview,
    report.yearly2027.overview,
    ...report.yearly2027.months.flatMap((month) => [month.love, month.career, month.wealth, month.focus]),
  ].join('\n');
}

function testAllPairs(): void {
  const keys = listConflictPairKeys();
  assert(keys.length === 81, `expected 81 pairs, got ${keys.length}`);
  const hooks = new Set<string>();
  for (let outer = 1; outer <= 9; outer += 1) {
    for (let inner = 1; inner <= 9; inner += 1) {
      const key = `${outer}-${inner}`;
      assert(keys.includes(key), `missing pair ${key}`);
      const script = getConflictPairScript(outer, inner);
      assert(script.scene.trim().length > 0, `${key} scene`);
      assert(script.misread.trim().length > 0, `${key} misread`);
      assert(script.want.trim().length > 0, `${key} want`);
      assert(script.say.trim().length > 0, `${key} say`);
      const hook = firstSentence(script.scene);
      assert(hook.endsWith('。') || hook.endsWith('！') || hook.endsWith('？'), `${key} hook punctuation`);
      assert(!hooks.has(hook), `duplicate first sentence: ${hook}`);
      hooks.add(hook);
    }
  }
  assert(hooks.size === 81, '81 distinct first sentences');
  console.log('81 pair scripts passed');
}

function findBirth(predicate: (result: ReturnType<typeof calculateDualDestiny>) => boolean) {
  for (let year = 1950; year <= 2010; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let day = 1; day <= 28; day += 1) {
        const result = calculateDualDestiny(new Date(year, month - 1, day, 12), 12);
        if (predicate(result)) return result;
      }
    }
  }
  throw new Error('No matching birth date found');
}

function testMasterNumbers(): void {
  const masters = [11, 22, 33] as const;
  for (const master of masters) {
    const result = findBirth(
      (item) => item.solar.lifePathNumber === master || item.lunar.lifePathNumber === master
    );
    const report = buildPremiumDepthReport(result);
    const rootOuter = reduceMaster(result.solar.lifePathNumber);
    const rootInner = reduceMaster(result.lunar.lifePathNumber);
    const expected = getConflictPairScript(rootOuter, rootInner);
    assert(report.conflict.scene === expected.scene, `master ${master} uses reduced pair scene`);
    assert(Boolean(report.conflict.masterNote), `master ${master} has note`);
    assert(report.conflict.masterNote!.includes(String(master)), `master ${master} note mentions number`);
    assert(report.conflict.body.some((paragraph) => paragraph.includes('大師數')), `master ${master} body note`);
  }
  console.log('master number chapters passed');
}

function freeSentences(result: ReturnType<typeof calculateDualDestiny>): string[] {
  const solar = NUMBER_READINGS[result.solar.lifePathNumber as ReadingNumber];
  const lunar = NUMBER_READINGS[result.lunar.lifePathNumber as ReadingNumber];
  const forecast = calculateYearlyForecast(result, 2027);
  const chunks = [
    solar.love,
    solar.work,
    solar.innerLesson,
    solar.outer,
    solar.inner,
    solar.social,
    lunar.love,
    lunar.work,
    lunar.innerLesson,
    lunar.outer,
    lunar.inner,
    lunar.social,
    result.contrastReading.love,
    result.contrastReading.work,
    result.contrastReading.social,
    result.contrastReading.summary,
    result.contrastReading.quote,
    forecast.summary,
    forecast.loveTip,
    forecast.careerTip,
    forecast.healthTip,
    ...forecast.months.map((month) => month.tip),
  ];
  return chunks.flatMap((chunk) => collectSentences(chunk));
}

function testNoVerbatimFreeCopy(): void {
  const samples = [
    calculateDualDestiny(new Date(1990, 4, 15, 12), 12),
    calculateDualDestiny(new Date(1985, 1, 4, 12), 12),
    calculateDualDestiny(new Date(2008, 5, 6, 12), 12),
    findBirth((item) => reduceMaster(item.solar.lifePathNumber) === reduceMaster(item.lunar.lifePathNumber)),
  ];

  for (const result of samples) {
    const paid = paidCorpus(result);
    assert(!paid.includes(result.contrastReading.love), 'paid text must not repeat free contrast.love');
    assert(!paid.includes(result.contrastReading.work), 'paid text must not repeat free contrast.work');
    for (const sentence of freeSentences(result)) {
      assert(!paid.includes(sentence), `paid text repeated free sentence: ${sentence}`);
    }
  }
  console.log('no verbatim free-copy checks passed');
}

function testWealthDiffers(): void {
  const a = buildPremiumDepthReport(calculateDualDestiny(new Date(1990, 4, 15, 12), 12));
  const b = buildPremiumDepthReport(calculateDualDestiny(new Date(1988, 10, 3, 12), 12));
  const c = buildPremiumDepthReport(
    findBirth((item) => reduceMaster(item.solar.lifePathNumber) === reduceMaster(item.lunar.lifePathNumber))
  );
  assert(a.wealth.body.join('\n') !== b.wealth.body.join('\n'), 'wealth differs across people A/B');
  assert(a.wealth.body.join('\n') !== c.wealth.body.join('\n'), 'wealth differs across people A/C');
  assert(b.wealth.body.join('\n') !== c.wealth.body.join('\n'), 'wealth differs across people B/C');
  console.log('wealth personalization passed');
}

function testMonthlyUsesLunarAndContrast(): void {
  const a = calculateDualDestiny(new Date(1990, 4, 15, 12), 12);
  const b = calculateDualDestiny(new Date(1991, 4, 15, 12), 12);
  const forecastA = calculateYearlyForecast(a, 2027);
  const forecastB = calculateYearlyForecast(b, 2027);
  assert(
    forecastA.months.every((month, index) => month.personalMonth === forecastB.months[index].personalMonth),
    'same solar month/day should share solar personal months'
  );

  const lunarA = lunarPersonalMonth(a.birthData.lunarMonth, a.birthData.lunarDay, 2027, 1);
  const lunarB = lunarPersonalMonth(b.birthData.lunarMonth, b.birthData.lunarDay, 2027, 1);
  const reportA = buildPremiumDepthReport(a);
  const reportB = buildPremiumDepthReport(b);

  const sameSolarDifferentLunarOrContrast =
    lunarA !== lunarB || a.contrastIndex !== b.contrastIndex || a.contrastReading.level !== b.contrastReading.level;
  assert(sameSolarDifferentLunarOrContrast, 'fixture should differ on lunar side or contrast');
  assert(
    reportA.yearly2027.months[0].love !== reportB.yearly2027.months[0].love ||
      reportA.yearly2027.months[0].career !== reportB.yearly2027.months[0].career ||
      reportA.yearly2027.months[0].wealth !== reportB.yearly2027.months[0].wealth,
    'same solar personal month but different lunar/contrast should change monthly content'
  );

  const sameContrastDifferent = findBirth(
    (item) =>
      item.birthData.solarMonth === a.birthData.solarMonth &&
      item.birthData.solarDay === a.birthData.solarDay &&
      item.contrastReading.level !== a.contrastReading.level
  );
  const reportC = buildPremiumDepthReport(sameContrastDifferent);
  assert(
    reportA.yearly2027.months[2].focus !== reportC.yearly2027.months[2].focus,
    'different contrast level should change monthly focus'
  );
  console.log('monthly lunar/contrast checks passed');
}

const META_WORDS = ['付費', '本章', '免費流年區'];

function reportBodyParagraphs(report: ReturnType<typeof buildPremiumDepthReport>): string[] {
  return [...report.love.body, ...report.career.body, ...report.wealth.body];
}

function testPersonalizedBodiesDiffer(): void {
  const a = buildPremiumDepthReport(calculateDualDestiny(new Date(1990, 4, 15, 12), 12));
  const b = buildPremiumDepthReport(calculateDualDestiny(new Date(1972, 7, 19, 12), 12));
  const aParas = reportBodyParagraphs(a);
  const bParas = new Set(reportBodyParagraphs(b));
  for (const paragraph of aParas) {
    assert(!bParas.has(paragraph), `love/career/wealth paragraph identical across different people: ${paragraph}`);
  }
  console.log('personalized body paragraphs differ across people');
}

function testNoMetaWords(): void {
  const samples = [
    calculateDualDestiny(new Date(1990, 4, 15, 12), 12),
    calculateDualDestiny(new Date(1972, 7, 19, 12), 12),
    calculateDualDestiny(new Date(1985, 1, 4, 12), 12),
  ];
  for (const result of samples) {
    const report = buildPremiumDepthReport(result);
    const body = [
      ...report.conflict.body,
      ...report.love.body,
      ...report.career.body,
      ...report.wealth.body,
      report.yearly2027.overview,
      report.yearly2027.preview,
    ].join('\n');
    for (const word of META_WORDS) {
      assert(!body.includes(word), `report body contains meta word ${word}`);
    }
    assert(!report.love.body.some((paragraph) => paragraph.includes(report.conflict.say.replace(/^「|」$/g, ''))), 'love body must not reuse chapter spoken line');
    assert(report.conflict.body[0] === report.conflict.scene, 'chapter opens with the scene');
    assert(firstSentence(report.conflict.body[0]) === report.conflict.hook, 'chapter first sentence is the hook');
    assert(!report.conflict.body.join('\n').includes('根基數'), 'master note avoids lookup jargon');
  }
  console.log('no meta-word checks passed');
}

function thirdSentenceOf(text: string): string {
  const sentences = collectSentences(text);
  assert(sentences.length >= 3, `expected at least 3 sentences: ${text}`);
  return sentences[sentences.length - 1];
}

function testThirdSentenceDependsOnPersonalMonthsAndLevel(): void {
  const levels: ContrastLevel[] = ['low', 'mild', 'medium', 'high'];
  for (const category of ['love', 'career', 'wealth'] as const) {
    const baseline = buildMonthlyThirdSentence(category, 9, 3, 'mild');
    assert(baseline === buildMonthlyThirdSentence(category, 9, 3, 'mild'), `${category} third sentence is stable`);
    assert(baseline !== buildMonthlyThirdSentence(category, 9, 3, 'high'), `${category} contrast level changes third sentence`);
    assert(baseline !== buildMonthlyThirdSentence(category, 1, 3, 'mild'), `${category} solar personal month changes third sentence`);
    assert(baseline !== buildMonthlyThirdSentence(category, 9, 4, 'mild'), `${category} lunar personal month changes third sentence`);
    assert(baseline.includes('外在個人月 9'), `${category} third sentence names solar personal month`);
    assert(baseline.includes('內在個人月 3'), `${category} third sentence names lunar personal month`);
    assert(!baseline.includes('開新局') || category !== 'love', 'closing month must not talk about opening a new chapter');
  }

  const report = buildPremiumDepthReport(calculateDualDestiny(new Date(1985, 1, 4, 12), 12));
  const january = report.yearly2027.months[0];
  assert(january.personalMonth === 9, '1985-02-04 January solar personal month is 9');
  assert(january.love.includes('整理舊情緒'), 'January love keeps the closing theme');
  assert(!january.love.includes('開新局'), 'January love third sentence must not contradict the closing theme');
  for (const month of report.yearly2027.months) {
    for (const category of ['love', 'career', 'wealth'] as const) {
      const third = thirdSentenceOf(month[category]);
      const expected = buildMonthlyThirdSentence(
        category,
        month.personalMonth,
        month.lunarPersonalMonth,
        getContrastLevel(calculateDualDestiny(new Date(1985, 1, 4, 12), 12).contrastIndex)
      );
      assert(third === expected, `${category} month ${month.month} third sentence must follow personal months and contrast`);
    }
  }

  let matchedPair = false;
  outer: for (let year = 1950; year <= 2005; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let day = 1; day <= 28; day += 1) {
        const a = calculateDualDestiny(new Date(year, month - 1, day, 12), 12);
        for (let yearB = year + 1; yearB <= 2005; yearB += 1) {
          const b = calculateDualDestiny(new Date(yearB, month - 1, day, 12), 12);
          const reportA = buildPremiumDepthReport(a);
          const reportB = buildPremiumDepthReport(b);
          const sameMonths = reportA.yearly2027.months.every(
            (item, index) =>
              item.personalMonth === reportB.yearly2027.months[index].personalMonth &&
              item.lunarPersonalMonth === reportB.yearly2027.months[index].lunarPersonalMonth
          );
          if (sameMonths && a.contrastReading.level !== b.contrastReading.level) {
            assert(
              reportA.yearly2027.months[0].love !== reportB.yearly2027.months[0].love,
              'identical personal months with different contrast levels must change monthly love text'
            );
            matchedPair = true;
            break outer;
          }
        }
      }
    }
  }
  assert(matchedPair, 'found two people with identical personal months but different contrast levels');
  for (const level of levels) {
    assert(buildMonthlyThirdSentence('love', 4, 4, level).includes(getContrastLevelLabelSafe(level)), `level ${level} appears in third sentence`);
  }
  console.log('third-sentence derivation checks passed');
}

function getContrastLevelLabelSafe(level: ContrastLevel): string {
  return {
    low: '低反差',
    mild: '輕度反差',
    medium: '中度反差',
    high: '高反差',
  }[level];
}

function testMonthlySentenceRepetition(): void {
  const report = buildPremiumDepthReport(calculateDualDestiny(new Date(1990, 4, 15, 12), 12));
  for (const category of ['love', 'career', 'wealth'] as const) {
    const counts = new Map<string, number>();
    for (const month of report.yearly2027.months) {
      for (const sentence of collectSentences(month[category])) {
        counts.set(sentence, (counts.get(sentence) ?? 0) + 1);
      }
    }
    for (const [sentence, count] of counts) {
      assert(count <= 3, `${category} sentence repeated ${count} times: ${sentence}`);
    }
  }
  console.log('monthly sentence repetition checks passed');
}

function testDownloadsAndForecastUntouched(): void {
  const result = calculateDualDestiny(new Date(1990, 4, 15, 12), 12);
  const before = JSON.stringify(calculateYearlyForecast(result, 2027));
  const report = buildPremiumDepthReport(result);
  const after = JSON.stringify(calculateYearlyForecast(result, 2027));
  assert(before === after, 'free yearlyForecast output unchanged');
  const markdown = premiumReportToMarkdown(report, result.birthData);
  const html = premiumReportToHtml(report, result.birthData);
  assert(markdown.includes(report.conflict.hook), 'markdown includes chapter hook');
  assert(html.includes('你的內外衝突劇本'), 'html includes chapter title');
  assert(markdown.indexOf('你的內外衝突劇本') < markdown.indexOf('感情深度解析'), 'markdown chapter order');
  console.log('download and forecast checks passed');
}

testAllPairs();
testMasterNumbers();
testNoVerbatimFreeCopy();
testWealthDiffers();
testMonthlyUsesLunarAndContrast();
testPersonalizedBodiesDiffer();
testNoMetaWords();
testThirdSentenceDependsOnPersonalMonthsAndLevel();
testMonthlySentenceRepetition();
testDownloadsAndForecastUntouched();
console.log('All premium report tests passed!');
