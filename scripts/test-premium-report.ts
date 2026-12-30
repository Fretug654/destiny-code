import { calculateDualDestiny } from '../src/utils/destinyCalculator';
import { calculateYearlyForecast } from '../src/utils/yearlyForecast';
import {
  buildPremiumDepthReport,
  lunarPersonalMonth,
  premiumReportToHtml,
  premiumReportToMarkdown,
} from '../src/lib/premiumReport';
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

const MONTH_LOVE: Record<number, string> = {
  1: '適合主動開啟一段對話，或為關係訂一個新的小目標。',
  2: '把傾聽放在表達前面，伴侶或曖昧對象會感受到你的在乎。',
  3: '用輕鬆約會或共同興趣加溫，避免把玩笑開得太重。',
  4: '用實際陪伴建立安全感，承諾要說到也要做到。',
  5: '安排一點新鮮行程，同時保留彼此空間。',
  6: '關心家人與伴侶的日常需要，關係會在細節裡回溫。',
  7: '適合深談價值觀，不必急著立刻得到答案。',
  8: '談清楚界線與分工，感情裡的公平感會提升。',
  9: '整理舊情緒或舊關係，把力氣留給真正重要的人。',
};

const MONTH_CAREER: Record<number, string> = {
  1: '提出新提案或啟動拖延已久的計畫。',
  2: '尋求合作與回饋，團隊節奏會比單打獨鬥順。',
  3: '適合簡報、投稿、曝光作品或對外溝通。',
  4: '把流程、文件與進度收斂，打底比擴張重要。',
  5: '接受彈性任務或跨部門合作，保持行程緩衝。',
  6: '承擔可以，但要同步談資源與分工。',
  7: '適合進修、複盤與策略思考，少做表面忙碌。',
  8: '把握談判、報價、升遷或資源整合的窗口。',
  9: '完成收尾與交接，為下一階段騰出空間。',
};

const MONTH_WEALTH: Record<number, string> = {
  1: '適合重新設定年度預算與收入目標。',
  2: '合作分潤或共同開支要先講清楚。',
  3: '曝光可能帶來副業或接案機會，先評估工時。',
  4: '檢查固定支出，把儲蓄自動化。',
  5: '變動月避免大額衝動消費，先留現金水位。',
  6: '家庭相關開銷上升，提前預留即可降低壓力。',
  7: '重大金錢決策宜多方比較，不急著簽約。',
  8: '有機會談到更好條件，記得把風險寫進計畫。',
  9: '清理訂閱、呆帳與不再需要的支出。',
};

const LUNAR_MONTH_LOVE: Record<number, string> = {
  1: '內在節奏想先為自己做一次主，感情裡適合把真正想要的相處方式講出來。',
  2: '內在節奏需要被溫柔接住，先確認對方有沒有被好好聽見。',
  3: '內在節奏想被回應，適合把沒說完的感受補成一句完整的話。',
  4: '內在節奏需要可預期的陪伴，把約定寫進行事曆會比較安心。',
  5: '內在節奏想透氣，先講你需要的空間，再安排一起的時間。',
  6: '內在節奏想照顧也想被照顧，記得把付出改成雙向。',
  7: '內在節奏想沉澱，深度對話之後允許彼此安靜。',
  8: '內在節奏在乎對等，感情裡的付出和界線值得被談清楚。',
  9: '內在節奏想把心放回真正重要的人，舊情緒適合被整理而不是被忽略。',
};

const LUNAR_MONTH_CAREER: Record<number, string> = {
  1: '內在節奏想帶頭，適合提出一個你願意掛名的方向。',
  2: '內在節奏需要合作安全感，先找能互相補位的人。',
  3: '內在節奏想被聽見，把想法講成別人記得住的一句。',
  4: '內在節奏需要秩序，先把步驟寫下來再加速。',
  5: '內在節奏想換空氣，任務裡留一點可調整的彈性。',
  6: '內在節奏容易接下照顧責任，先談分工再答應。',
  7: '內在節奏想把事情想透，留一段不被會議切開的時間。',
  8: '內在節奏在乎結果可控，權責和資源先確認。',
  9: '內在節奏在乎收尾和意義，把未完成的事收成一個段落。',
};

const LUNAR_MONTH_WEALTH: Record<number, string> = {
  1: '內在金錢節奏想為自己的目標留一筆，先分開面子開銷和真心想做的事。',
  2: '內在金錢節奏怕人情尷尬，共同開支用紀錄代替不好意思。',
  3: '內在金錢節奏容易跟著場合走，先訂娛樂上限再赴約。',
  4: '內在金錢節奏需要表格，固定支出先標出來再談彈性。',
  5: '內在金錢節奏想保留選擇，預備金比一時興致更重要。',
  6: '內在金錢節奏容易流向家人，先留下屬於你的照顧額度。',
  7: '內在金錢節奏想研究夠了再決定，給比較設一個截止日。',
  8: '內在金錢節奏在乎掌控，大額決定先寫下可承受範圍。',
  9: '內在金錢節奏容易想分享，先守住自己的基本盤。',
};

function testMonthsAreSolarPlusLunarOnly(): void {
  const samples = [
    calculateDualDestiny(new Date(1985, 1, 4, 12), 12),
    calculateDualDestiny(new Date(1990, 4, 15, 12), 12),
    calculateDualDestiny(new Date(1972, 7, 19, 12), 12),
  ];
  for (const result of samples) {
    const report = buildPremiumDepthReport(result);
    for (const month of report.yearly2027.months) {
      const love = `${MONTH_LOVE[month.personalMonth]} ${LUNAR_MONTH_LOVE[month.lunarPersonalMonth]}`;
      const career = `${MONTH_CAREER[month.personalMonth]} ${LUNAR_MONTH_CAREER[month.lunarPersonalMonth]}`;
      const wealth = `${MONTH_WEALTH[month.personalMonth]} ${LUNAR_MONTH_WEALTH[month.lunarPersonalMonth]}`;
      assert(month.love === love, `month ${month.month} love is exactly solar plus lunar text`);
      assert(month.career === career, `month ${month.month} career is exactly solar plus lunar text`);
      assert(month.wealth === wealth, `month ${month.month} wealth is exactly solar plus lunar text`);
      assert(!month.love.includes('外在個人月'), `month ${month.month} love has no third contrast sentence`);
      assert(month.focus.includes(month.love) && month.focus.includes(month.career) && month.focus.includes(month.wealth), `month ${month.month} focus uses the same monthly text`);
    }
    const markdown = premiumReportToMarkdown(report, result.birthData);
    assert(markdown.includes(report.yearly2027.months[0].love), 'markdown includes simplified monthly love text');
    assert(!markdown.includes('你的雙曆反差屬於') || markdown.includes(report.yearly2027.overview), 'download overview carries contrast guidance');
  }
  console.log('monthly solar-plus-lunar checks passed');
}

function testOverviewDiffersByContrastLevel(): void {
  const byLevel = new Map<string, string>();
  for (let year = 1950; year <= 2010; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let day = 1; day <= 28; day += 1) {
        const result = calculateDualDestiny(new Date(year, month - 1, day, 12), 12);
        const report = buildPremiumDepthReport(result);
        const level = result.contrastReading.level;
        if (!byLevel.has(level)) {
          byLevel.set(level, report.yearly2027.overview);
        }
        assert(report.yearly2027.preview === report.yearly2027.overview, 'yearly preview matches overview');
        assert(
          (report.yearly2027.overview.match(/你的雙曆反差屬於/g) ?? []).length === 1,
          'overview states the contrast label once'
        );
        if (byLevel.size === 4) break;
      }
      if (byLevel.size === 4) break;
    }
    if (byLevel.size === 4) break;
  }
  assert(byLevel.size === 4, 'found all four contrast levels');
  const paragraphs = [...byLevel.values()];
  for (let i = 0; i < paragraphs.length; i += 1) {
    for (let j = i + 1; j < paragraphs.length; j += 1) {
      assert(paragraphs[i] !== paragraphs[j], 'overview differs by contrast level');
    }
  }

  const mild = buildPremiumDepthReport(calculateDualDestiny(new Date(1985, 1, 4, 12), 12));
  const high = findBirth((item) => item.contrastReading.level === 'high');
  const highReport = buildPremiumDepthReport(high);
  assert(mild.yearly2027.overview !== highReport.yearly2027.overview, 'mild and high overviews differ');
  const markdown = premiumReportToMarkdown(mild, calculateDualDestiny(new Date(1985, 1, 4, 12), 12).birthData);
  const html = premiumReportToHtml(mild, calculateDualDestiny(new Date(1985, 1, 4, 12), 12).birthData);
  assert(markdown.includes(mild.yearly2027.overview), 'markdown includes overview contrast paragraph');
  assert(html.includes(mild.yearly2027.overview.replace(/&/g, '&amp;')), 'html includes overview contrast paragraph');
  console.log('overview contrast-level checks passed');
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
  assert(markdown.includes(report.yearly2027.overview), 'markdown includes yearly overview');
  assert(html.includes(report.yearly2027.overview), 'html includes yearly overview');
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
testMonthsAreSolarPlusLunarOnly();
testOverviewDiffersByContrastLevel();
testMonthlySentenceRepetition();
testDownloadsAndForecastUntouched();
console.log('All premium report tests passed!');
