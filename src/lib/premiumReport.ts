import { NUMBER_READINGS, getPersonaArchetypeTitle, reduceMaster, type ReadingNumber } from '@/lib/readings';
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
  keyword: string;
  love: string;
  career: string;
  wealth: string;
  focus: string;
};

export type PremiumDepthReport = {
  title: string;
  summary: string;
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
  1: '你在感情裡需要被看見主導力，也需要練習把決定權分出去。當你願意先問對方想要什麼，關係會從角力轉成並肩。',
  2: '你很會照顧氣氛，卻常把真心藏在配合後面。把需求說清楚，比默默忍耐更能讓對方靠近。',
  3: '你靠交流點燃感情，沉默會讓你不安。把玩笑底下的真實感受說出來，親密才站得住。',
  4: '你用穩定與承諾愛人，但關係不是專案。留一點柔軟與即興，對方會更有安全感。',
  5: '你需要自由與新鮮感。找到願意一起探索、也尊重獨處的人，感情才走得長。',
  6: '你很會付出，卻容易忽略自己的界線。健康的愛是雙向滋養，不是單方面承擔。',
  7: '你要的是精神共鳴。深度對話比熱鬧場合更能確認彼此，信任建立後你會非常忠誠。',
  8: '你重視實際承諾，也容易把關係經營成績效。練習示弱與表達柔軟，對方會更敢靠近。',
  9: '你渴望靈魂層面的理解。愛可以很深，但不要用拯救取代平等，記得留位置給自己。',
};

const CAREER_DEPTH: Record<number, string> = {
  1: '你適合能自己拍板的位置。與其等待被指派，不如提出一個你願意負責到底的方向。',
  2: '你的優勢在協調與補位。找到能互相信任的夥伴，比單打獨鬥更能把事情做完整。',
  3: '你適合需要表達、內容與溝通的舞台。把點子收斂成可交付成果，能見度會明顯上升。',
  4: '你擅長把混亂整理成流程。穩定累積看似慢，卻是你最可靠的升遷路徑。',
  5: '你需要變化與跨界。短期專案、新技能與彈性合作，比一成不變的節奏更能留住你。',
  6: '你常被交付照顧團隊的責任。學會分配與說不，才能把責任變成影響力。',
  7: '你適合研究、策略與深度專業。給自己完整思考時間，判斷會比急著表態更準。',
  8: '你對成果與資源很敏感。談判、管理與整合機會時，記得把人也一起帶上。',
  9: '你在意工作的意義。完成收尾、傳承經驗，會比追逐下一個頭銜更有力量。',
};

const WEALTH_DEPTH: Record<number, string> = {
  1: '你的財運跟著開創走。收入突破常出現在你敢先做決定的時候，但要避免衝動一次押太大。',
  2: '你的財運跟人際合作綁在一起。共同經營、分潤與信任關係，比單線衝刺更穩。',
  3: '你的財運來自曝光與表達。內容、業務、教學或作品變現，會比死薪水更有彈性。',
  4: '你的財運靠紀律累積。預算、儲蓄與長期配置，比短線刺激更符合你的格局。',
  5: '你的財運帶有變動性。多元收入可行，但要先留緊急預備金，避免機會來時現金斷線。',
  6: '你的財運常流向家庭與責任。先照顧好自己的帳戶，才有餘裕持續付出。',
  7: '你的財運適合慢決策。研究清楚再投入，比跟風更能守住成果。',
  8: '你的財運與掌控資源有關。談判、升遷與資產配置是主場，但別讓風險控管缺席。',
  9: '你的財運與給予、完成循環有關。該收的款項與該結束的耗損，都值得一次整理。',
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

export function buildPremiumDepthReport(result: DualResultWithBirth): PremiumDepthReport {
  const solar = readingOf(result.solar.lifePathNumber);
  const lunar = readingOf(result.lunar.lifePathNumber);
  const solarTitle = getPersonaArchetypeTitle(result.solar.lifePathNumber, solar.title);
  const lunarTitle = getPersonaArchetypeTitle(result.lunar.lifePathNumber, lunar.title);
  const solarRoot = rootOf(result.solar.lifePathNumber);
  const lunarRoot = rootOf(result.lunar.lifePathNumber);
  const contrast = result.contrastReading;
  const forecast = calculateYearlyForecast(result, 2027);

  const loveBody = [
    `外在你是【${solarTitle}】，感情表現是：${solar.love}`,
    `內在你是【${lunarTitle}】，私下真正渴望的是：${lunar.love}`,
    LOVE_DEPTH[solarRoot] ?? LOVE_DEPTH[1],
    LOVE_DEPTH[lunarRoot] ?? LOVE_DEPTH[1],
    `雙曆反差 ${result.contrastIndex}%（${contrast.levelLabel}）。${contrast.love}`,
    `給你的感情練習：${solar.innerLesson} 同時記得，${lunar.innerLesson}`,
  ];

  const careerBody = [
    `外在職場形象偏向【${solarTitle}】：${solar.work}`,
    `內在天命【${lunarTitle}】提醒你：${lunar.work}`,
    CAREER_DEPTH[solarRoot] ?? CAREER_DEPTH[1],
    CAREER_DEPTH[lunarRoot] ?? CAREER_DEPTH[1],
    `反差課題：${contrast.work}`,
    `你的外在優勢包括 ${solar.strengths.join('、')}；內在要留意 ${lunar.blindspots.join('、')}。`,
  ];

  const wealthBody = [
    WEALTH_DEPTH[solarRoot] ?? WEALTH_DEPTH[1],
    `內在財運底色：${WEALTH_DEPTH[lunarRoot] ?? WEALTH_DEPTH[1]}`,
    `當外在【${solarTitle}】與內在【${lunarTitle}】拉扯時，金錢決策容易一下衝、一下縮。先分清「我想被看見」與「我真正需要的安全感」。`,
    `今年個人流年主題可對照免費流年區；付費深度報告則把財運放回你的雙曆格局：外在求表現，內在求安定。`,
    `具體做法：每月固定檢視一次現金流，重大支出先睡一晚；合作分潤先寫清楚，避免人情壓力變成財務壓力。`,
  ];

  const months: PremiumMonthDepth[] = forecast.months.map((month) => ({
    month: month.month,
    personalMonth: month.personalMonth,
    keyword: month.keyword,
    love: MONTH_LOVE[month.personalMonth] ?? MONTH_LOVE[1],
    career: MONTH_CAREER[month.personalMonth] ?? MONTH_CAREER[1],
    wealth: MONTH_WEALTH[month.personalMonth] ?? MONTH_WEALTH[1],
    focus: `${month.month} 月關鍵字「${month.keyword}」。${month.tip}。感情：${MONTH_LOVE[month.personalMonth]} 事業：${MONTH_CAREER[month.personalMonth]} 財運：${MONTH_WEALTH[month.personalMonth]}`,
  }));

  return {
    title: '雙曆深度解析報告',
    summary: `外在你是【${solarTitle}】，內在你是【${lunarTitle}】，雙曆反差度 ${result.contrastIndex}%。以下為感情、事業、財運與 2027 逐月流年的完整深度解析，僅供娛樂與自我探索參考。`,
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
      preview: `2027 年個人流年為 ${forecast.personalYear}，主題是「${forecast.themeTitle}」。${forecast.summary}`,
      themeTitle: forecast.themeTitle,
      overview: `2027 年你的個人流年數字是 ${forecast.personalYear}（${forecast.themeTitle}）。${forecast.summary} 感情提醒：${forecast.loveTip} 事業提醒：${forecast.careerTip} 身心提醒：${forecast.healthTip}`,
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
        `### ${m.month} 月｜${m.keyword}\n- 感情：${m.love}\n- 事業：${m.career}\n- 財運：${m.wealth}\n- 本月焦點：${m.focus}`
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
