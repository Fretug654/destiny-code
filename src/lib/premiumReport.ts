import {
  NUMBER_READINGS,
  getContrastLevel,
  getPersonaArchetypeTitle,
  reduceMaster,
  type ContrastLevel,
  type ReadingNumber,
} from '@/lib/readings';
import {
  buildInnerOuterConflictChapter,
  buildPersonalizedWealthParagraphs,
  getConflictPairScript,
  type InnerOuterConflictChapter,
} from '@/lib/innerOuterConflict';
import { calculateYearlyForecast } from '@/utils/yearlyForecast';
import type { DualChartResult } from '@/utils/destinyCalculator';

export type PremiumBirthSummary = {
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  birthHour?: number;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
};

export type PremiumMonthDepth = {
  month: number;
  personalMonth: number;
  lunarPersonalMonth: number;
  keyword: string;
  love: string;
  career: string;
  wealth: string;
  focus: string;
};

export type PremiumDepthReport = {
  title: string;
  summary: string;
  conflict: InnerOuterConflictChapter;
  love: {
    title: string;
    preview: string;
    body: string[];
  };
  career: {
    title: string;
    preview: string;
    body: string[];
  };
  wealth: {
    title: string;
    preview: string;
    body: string[];
  };
  yearly2027: {
    title: string;
    preview: string;
    themeTitle: string;
    overview: string;
    months: PremiumMonthDepth[];
  };
};

type DualResultWithBirth = DualChartResult & { birthData: PremiumBirthSummary };

const LOVE_DEPTH: Record<number, string> = {
  1: '付費感情解析裡，你需要被看見主導力，也需要練習把決定權分出去。當你願意先問對方想要什麼，關係會從角力轉成並肩。',
  2: '付費感情解析裡，你很會照顧氣氛，卻常把真心藏在配合後面。把需求說清楚，比默默忍耐更能讓對方靠近。',
  3: '付費感情解析裡，你靠交流點燃感情，沉默會讓你不安。把玩笑底下的真實感受說出來，親密才站得住。',
  4: '付費感情解析裡，你用穩定與承諾愛人，但關係不是專案。留一點柔軟與即興，對方會更有安全感。',
  5: '付費感情解析裡，你需要自由與新鮮感。找到願意一起探索、也尊重獨處的人，感情才走得長。',
  6: '付費感情解析裡，你很會付出，卻容易忽略自己的界線。健康的愛是雙向滋養，不是單方面承擔。',
  7: '付費感情解析裡，你要的是精神共鳴。深度對話比熱鬧場合更能確認彼此，信任建立後你會非常忠誠。',
  8: '付費感情解析裡，你重視實際承諾，也容易把關係經營成績效。練習示弱與表達柔軟，對方會更敢靠近。',
  9: '付費感情解析裡，你渴望靈魂層面的理解。愛可以很深，但不要用拯救取代平等，記得留位置給自己。',
};

const CAREER_DEPTH: Record<number, string> = {
  1: '付費事業解析裡，你適合能自己拍板的位置。與其等待被指派，不如提出一個你願意負責到底的方向。',
  2: '付費事業解析裡，你的優勢在協調與補位。找到能互相信任的夥伴，比單打獨鬥更能把事情做完整。',
  3: '付費事業解析裡，你適合需要表達、內容與溝通的舞台。把點子收斂成可交付成果，能見度會明顯上升。',
  4: '付費事業解析裡，你擅長把混亂整理成流程。穩定累積看似慢，卻是你最可靠的升遷路徑。',
  5: '付費事業解析裡，你需要變化與跨界。短期專案、新技能與彈性合作，比一成不變的節奏更能留住你。',
  6: '付費事業解析裡，你常被交付照顧團隊的責任。學會分配與說不，才能把責任變成影響力。',
  7: '付費事業解析裡，你適合研究、策略與深度專業。給自己完整思考時間，判斷會比急著表態更準。',
  8: '付費事業解析裡，你對成果與資源很敏感。談判、管理與整合機會時，記得把人也一起帶上。',
  9: '付費事業解析裡，你在意工作的意義。完成收尾、傳承經驗，會比追逐下一個頭銜更有力量。',
};

const WEALTH_OUTER: Record<number, string> = {
  1: '對外談錢時，你習慣先做決定。收入突破常出現在你敢先出手的時候，但要避免一次押太大。',
  2: '對外談錢時，你很在乎合作是否公平。共同經營與信任關係，往往比單線衝刺更穩。',
  3: '對外談錢時，曝光與表達常幫你打開機會。內容、業務或作品變現，會比死薪水更有彈性。',
  4: '對外談錢時，你靠紀律累積。預算、儲蓄與長期安排，比短線刺激更符合你的節奏。',
  5: '對外談錢時，收入容易跟著變動走。多元來源可行，但要先留緊急預備金。',
  6: '對外談錢時，開銷常流向家庭與責任。先照顧好自己的帳戶，才有餘裕持續付出。',
  7: '對外談錢時，你適合慢決策。資料看清楚再投入，比跟風更能守住成果。',
  8: '對外談錢時，你對資源與條件很敏感。談判與整合是主場，但風險範圍要先寫下來。',
  9: '對外談錢時，給予與收尾常一起出現。該收的款項與該結束的耗損，都值得一次整理。',
};

const WEALTH_INNER: Record<number, string> = {
  1: '私下你希望金錢能證明自己做得了主，安全感來自「這筆是我決定的」。',
  2: '私下你希望金錢不要傷感情，安全感來自帳目清楚、關係也不尷尬。',
  3: '私下你希望花錢能換來被回應的生活，安全感來自日子還有一點光。',
  4: '私下你希望每一筆都有位置，安全感來自表格和可預期的餘額。',
  5: '私下你希望錢能換成選擇權，安全感來自隨時還能轉身。',
  6: '私下你希望錢能安頓重要的人，安全感來自「該顧的都顧到了」。',
  7: '私下你希望金錢決定經得起追問，安全感來自理解夠深。',
  8: '私下你希望資源仍在掌握裡，安全感來自風險範圍清楚。',
  9: '私下你希望錢能接到你在乎的意義，安全感來自沒有違背自己。',
};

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

const CONTRAST_MONTH: Record<ContrastLevel, { love: string; career: string; wealth: string }> = {
  low: {
    love: '反差偏低，內外對感情的期待接近，記得同一種習慣被放大時也要有人提醒你。',
    career: '反差偏低，工作節奏內外接近，優勢明顯，也要避免同一種盲點重複出現。',
    wealth: '反差偏低，花錢習慣內外接近，決策快，也比較少人幫你踩煞車。',
  },
  mild: {
    love: '反差輕度，內外大致能互相翻譯，偶爾把沒說出口的那一面補上一句。',
    career: '反差輕度，外在角色和內在節奏大致合拍，換任務時仍值得先對齊期待。',
    wealth: '反差輕度，金錢決定大致穩，偶爾仍會為了維持形象多花一筆。',
  },
  medium: {
    love: '反差中度，感情裡外在表現和內在需求會輪流上場，先分開講清楚。',
    career: '反差中度，職場形象和內在節奏不完全同一套，重要場合先決定你要被看成哪一面。',
    wealth: '反差中度，結帳前後容易一下想表現、一下想守成，先分開兩種動機。',
  },
  high: {
    love: '反差偏高，別人看見的你和私下的你差很多，感情裡更需要把真心翻譯出來。',
    career: '反差偏高，外在角色容易蓋過內在需求，工作選擇要同時問你能不能長期忍受。',
    wealth: '反差偏高，金錢決定容易被內外拉扯，重大支出先隔夜再確認。',
  },
};

function asReadingNumber(n: number): ReadingNumber {
  if (n === 1 || n === 2 || n === 3 || n === 4 || n === 5 || n === 6 || n === 7 || n === 8 || n === 9 || n === 11 || n === 22 || n === 33) {
    return n;
  }
  return 1;
}

function readingOf(n: number) {
  return NUMBER_READINGS[asReadingNumber(n)];
}

function rootOf(n: number): number {
  return reduceMaster(n);
}

function reduceToDigit(n: number): number {
  let value = n;
  while (value > 9) {
    value = String(value)
      .split('')
      .reduce((sum, digit) => sum + parseInt(digit, 10), 0);
  }
  return value || 1;
}

export function lunarPersonalMonth(
  lunarMonth: number,
  lunarDay: number,
  year: number,
  month: number
): number {
  const lunarYear = reduceToDigit(lunarMonth + lunarDay + year);
  return reduceToDigit(lunarYear + month);
}

export function buildPremiumDepthReport(result: DualResultWithBirth): PremiumDepthReport {
  const solar = readingOf(result.solar.lifePathNumber);
  const lunar = readingOf(result.lunar.lifePathNumber);
  const solarTitle = getPersonaArchetypeTitle(result.solar.lifePathNumber, solar.title);
  const lunarTitle = getPersonaArchetypeTitle(result.lunar.lifePathNumber, lunar.title);
  const solarRoot = rootOf(result.solar.lifePathNumber);
  const lunarRoot = rootOf(result.lunar.lifePathNumber);
  const contrast = result.contrastReading;
  const contrastLevel = getContrastLevel(result.contrastIndex);
  const pair = getConflictPairScript(result.solar.lifePathNumber, result.lunar.lifePathNumber);
  const conflict = buildInnerOuterConflictChapter(
    result.solar.lifePathNumber,
    result.lunar.lifePathNumber,
    result.contrastIndex,
    contrast.levelLabel
  );
  const forecast = calculateYearlyForecast(result, 2027);

  const loveBody = [
    `付費感情章會把外在【${solarTitle}】的相處節奏，和內在【${lunarTitle}】私下真正要的靠近方式拆開來看。`,
    `內在這一側提醒你：關係裡最容易被忽略的，是你沒說出口、卻一直在等的那份回應。`,
    LOVE_DEPTH[solarRoot] ?? LOVE_DEPTH[1],
    ...(solarRoot === lunarRoot ? [] : [LOVE_DEPTH[lunarRoot] ?? LOVE_DEPTH[1]]),
    `雙曆反差 ${result.contrastIndex}%（${contrast.levelLabel}）。${pair.loveContrast}`,
    `這個月可以練習的一句：${conflict.say}`,
  ];

  const careerBody = [
    `付費事業章看的是外在【${solarTitle}】怎麼被職場讀取，以及內在【${lunarTitle}】真正能長期忍受的工作節奏。`,
    `別人常只看見你對外的那一面；付費解析會補上你私下用來判斷「這份工作值不值得留下」的標準。`,
    CAREER_DEPTH[solarRoot] ?? CAREER_DEPTH[1],
    ...(solarRoot === lunarRoot ? [] : [CAREER_DEPTH[lunarRoot] ?? CAREER_DEPTH[1]]),
    `反差課題：${pair.workContrast}`,
    `把外在優勢用在開局，把內在盲點寫進每週複盤，比只靠其中一面更穩。`,
  ];

  const wealthBody = [
    WEALTH_OUTER[solarRoot] ?? WEALTH_OUTER[1],
    `內在【${lunarTitle}】的金錢安全感：${WEALTH_INNER[lunarRoot] ?? WEALTH_INNER[1]}`,
    ...buildPersonalizedWealthParagraphs({
      solarLP: result.solar.lifePathNumber,
      lunarLP: result.lunar.lifePathNumber,
      contrastLevel,
      contrastIndex: result.contrastIndex,
      levelLabel: contrast.levelLabel,
    }),
  ];

  const months: PremiumMonthDepth[] = forecast.months.map((month) => {
    const lunarMonth = lunarPersonalMonth(
      result.birthData.lunarMonth,
      result.birthData.lunarDay,
      2027,
      month.month
    );
    const contrastMonth = CONTRAST_MONTH[contrastLevel];
    const love = `${MONTH_LOVE[month.personalMonth] ?? MONTH_LOVE[1]} ${LUNAR_MONTH_LOVE[lunarMonth] ?? LUNAR_MONTH_LOVE[1]} ${contrastMonth.love}`;
    const career = `${MONTH_CAREER[month.personalMonth] ?? MONTH_CAREER[1]} ${LUNAR_MONTH_CAREER[lunarMonth] ?? LUNAR_MONTH_CAREER[1]} ${contrastMonth.career}`;
    const wealth = `${MONTH_WEALTH[month.personalMonth] ?? MONTH_WEALTH[1]} ${LUNAR_MONTH_WEALTH[lunarMonth] ?? LUNAR_MONTH_WEALTH[1]} ${contrastMonth.wealth}`;
    return {
      month: month.month,
      personalMonth: month.personalMonth,
      lunarPersonalMonth: lunarMonth,
      keyword: month.keyword,
      love,
      career,
      wealth,
      focus: `${month.month} 月外在個人月 ${month.personalMonth}、內在個人月 ${lunarMonth}，反差 ${contrast.levelLabel}。感情：${love} 事業：${career} 財運：${wealth}`,
    };
  });

  return {
    title: '雙曆深度解析報告',
    summary: `外在你是【${solarTitle}】，內在你是【${lunarTitle}】，雙曆反差度 ${result.contrastIndex}%。以下先讀你的內外衝突劇本，再展開感情、事業、財運與 2027 逐月流年的完整深度解析，僅供娛樂與自我探索參考。`,
    conflict,
    love: {
      title: '感情深度解析',
      preview: loveBody[0],
      body: loveBody,
    },
    career: {
      title: '事業發展解析',
      preview: careerBody[0],
      body: careerBody,
    },
    wealth: {
      title: '財運格局解析',
      preview: wealthBody[0],
      body: wealthBody,
    },
    yearly2027: {
      title: '2027 逐月流年深度解析',
      preview: `2027 年付費流年會同時看外在個人年 ${forecast.personalYear} 與農曆內在節奏，並把反差 ${contrast.levelLabel} 寫進每個月。`,
      themeTitle: forecast.themeTitle,
      overview: `2027 年付費報告不只沿用外在個人年 ${forecast.personalYear}「${forecast.themeTitle}」，也會用農曆生日推內在個人月，並依你的反差等級調整每個月的感情、事業與財運提醒。免費流年區仍保留全年主題與每月一句提示。`,
      months,
    },
  };
}

export function premiumReportToMarkdown(
  report: PremiumDepthReport,
  birth: PremiumBirthSummary
): string {
  const hourLine =
    birth.birthHour !== undefined ? ` · ${birth.birthHour} 時` : '';
  const leap = birth.isLeapMonth ? '（閏月）' : '';
  const lines = [
    `# 天命密碼｜${report.title}`,
    '',
    report.summary,
    '',
    `陽曆 ${birth.solarYear} 年 ${birth.solarMonth} 月 ${birth.solarDay} 日${hourLine}`,
    `農曆 ${birth.lunarYear} 年 ${birth.lunarMonth} 月 ${birth.lunarDay} 日${leap}`,
    '',
    `## ${report.conflict.title}`,
    ...report.conflict.body.map((p) => `- ${p}`),
    '',
    `## ${report.love.title}`,
    ...report.love.body.map((p) => `- ${p}`),
    '',
    `## ${report.career.title}`,
    ...report.career.body.map((p) => `- ${p}`),
    '',
    `## ${report.wealth.title}`,
    ...report.wealth.body.map((p) => `- ${p}`),
    '',
    `## ${report.yearly2027.title}`,
    report.yearly2027.overview,
    '',
    ...report.yearly2027.months.map(
      (m) =>
        `### ${m.month} 月｜${m.keyword}\n- 外在個人月：${m.personalMonth}　內在個人月：${m.lunarPersonalMonth}\n- 感情：${m.love}\n- 事業：${m.career}\n- 財運：${m.wealth}\n- 本月焦點：${m.focus}`
    ),
    '',
    '僅供娛樂與自我探索參考，不構成專業命理、醫療、心理、法律或財務建議。',
    '',
  ];
  return lines.join('\n');
}

export function premiumReportToHtml(
  report: PremiumDepthReport,
  birth: PremiumBirthSummary
): string {
  const markdown = premiumReportToMarkdown(report, birth);
  const escaped = markdown
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="utf-8" />
  <title>天命密碼深度解析報告</title>
  <style>
    body { font-family: "Noto Sans TC", "PingFang TC", sans-serif; line-height: 1.7; max-width: 760px; margin: 40px auto; padding: 0 20px; color: #1a1a1a; }
    pre { white-space: pre-wrap; font-family: inherit; }
  </style>
</head>
<body>
  <pre>${escaped}</pre>
</body>
</html>`;
}
