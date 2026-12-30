import {
  NUMBER_READINGS,
  getContrastLevel,
  getContrastLevelLabel,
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

const LOVE_OUTER: Record<number, string> = {
  1: '對外相處時，你習慣先定節奏、先做決定。對方若覺得被安排，多半不是你不在乎，而是你太快把空白填上。先問一句對方想怎麼過今晚，關係會比較像並肩。',
  2: '對外相處時，你很會讀空氣、先讓一步。日子看起來和平，真心卻常停在「都可以」。把一個具體偏好說出來，對方才知道怎麼靠近你。',
  3: '對外相處時，你靠聊天、玩笑和共同興趣把距離拉近。冷場比意見不合更讓你不安；把玩笑底下那句認真的話補上，親密才站得住。',
  4: '對外相處時，你用準時、記得、做到來愛人。行程可靠很重要，偶爾留一段不排計畫的相處，對方會比較感覺被喜歡，而不只是被管理。',
  5: '對外相處時，你需要新鮮感和可轉身的空間。太密的行程會讓你想逃；先講你需要獨處的時段，再安排一起的時間，自由比較不會被誤會成冷淡。',
  6: '對外相處時，你很自然地先照顧對方的需要。付出能讓關係暖起來，若從不說自己累，愛會慢慢變成值班。留一件小事讓對方照顧你。',
  7: '對外相處時，你話不多，觀察比表演多。對方可能以為你冷，其實你在確認這段關係值不值得把心交出去。想清楚之後，主動講一句真心話。',
  8: '對外相處時，你在乎承諾有沒有落地、付出是否對等。條件談清楚可以，別讓相處只剩誰比較有用。偶爾示弱，對方會更敢靠近。',
  9: '對外相處時，你容易先看見對方的難處，也渴望被理解到價值觀那一層。愛可以很深，但拯救不是平等；留一個位置給你自己的需要。',
};

const LOVE_INNER: Record<number, string> = {
  1: '私下你要的是被承認有判斷力，而不是永遠當配合的那一方。關係裡若長期沒有你的決定權，你會先忍耐，再突然變得很硬。',
  2: '私下你要的是被溫柔接住，也怕一開口就破壞氣氛。委屈若一直沒說，你會在小事上忽然抽離，對方卻不知道發生了什麼。',
  3: '私下你要的是被回應。訊息已讀不回、約會只剩滑手機，都會讓你懷疑自己是不是不夠有趣。你需要的其實是一句完整的真心話。',
  4: '私下你要的是可預期的陪伴。臨時改約可以，先讓你知道原因；空泛的浪漫不如一個說到做到的下一步。',
  5: '私下你要的是選擇權。承諾本身不可怕，可怕的是從此不能轉身。先講你願意守住的部分，關係比較不會在深入時突然鬆掉。',
  6: '私下你要的是雙向的在乎。你很會給，卻很少練習收。若對方習慣被你照顧，記得把「我也需要」講成一件具體的事。',
  7: '私下你要的是被真正理解，而不是被熱鬧填滿。深度對話之後允許安靜，你會比較願意留下，而不是把門重新關上。',
  8: '私下你要的是關係裡的公平和掌控感。付出若長期不對等，你會開始用成績衡量這段感情，柔軟就更難出現。',
  9: '私下你要的是靈魂層面的懂得，也容易把對方的人生課題扛成自己的。先把自己的日子過穩，愛才不會變成單向輸血。',
};

const CAREER_OUTER: Record<number, string> = {
  1: '職場上你常被看成能拍板的人。與其等別人指派，不如提出一個你願意負責到底的方向；同時留一個能唱反調的窗口，團隊才跟得上。',
  2: '職場上你擅長補位、聽懂沒說完的話。事情常因你而比較順，功勞卻容易被看成「本來就該你做」。適時提出你要的分工。',
  3: '職場上你能把想法講得有畫面。點子很多時，先鎖定一個可交付的版本，能見度會比同時開三條戰線更實在。',
  4: '職場上你能把混亂收成步驟。穩定累積看似慢，卻是你最可靠的路；遇到例外時，先問最小必要調整是什麼，而不是整張表重來。',
  5: '職場上你適合變化快、能跨界的任務。固定重複太久你會悶；短專案結束後留下一個紀錄，自由才會變成可累積的能力。',
  6: '職場上你常被交付照顧團隊的責任。承擔可以，同步談資源和分工；說不是專業，不是冷漠。',
  7: '職場上你適合把問題想深再表態。給自己完整思考時間，也記得在截止前交出一個別人用得上的結論。',
  8: '職場上你對成果、條件和資源很敏感。談判時把風險寫進計畫，也把人一起帶上，成績才不會只剩數字。',
  9: '職場上你在意這份工作有沒有意義。把理想收成這季能完成的一件事，比一次想改變全部更走得遠。',
};

const CAREER_INNER: Record<number, string> = {
  1: '私下你判斷一份工作值不值得留下，看的是你能不能做主。頭銜再好看，若長期只能執行別人的決定，你會先煩，再想離開。',
  2: '私下你需要合作裡的安全感。高壓對抗的環境會讓你耗損；有能互相補位的人，你才願意把事情做完整。',
  3: '私下你需要被聽見。重複性高、沒有表達出口的流程，會讓你很快失去動力；把成果講出來，你才覺得這份工作有你。',
  4: '私下你需要秩序和可檢查的進度。目標一直改、責任一直漂，你會比加班更焦慮。先把步驟寫下來，你才踩得住。',
  5: '私下你需要彈性。班表若完全沒有轉身空間，你會在表現最好的時候開始想逃；留一段可實驗的任務，你比較留得住。',
  6: '私下你在乎團隊有沒有被好好對待。純競爭、缺乏人情的環境會讓你空虛；照顧人可以，別讓自己變成唯一的緩衝墊。',
  7: '私下你需要把事情想透。會議若只剩表面忙碌，你會抽離；留一段不被切開的時間，判斷會比急著表態更準。',
  8: '私下你在乎結果是否可控。權責不清、資源不到位時，你會加倍盯緊；先確認誰拍板，你才肯把力氣押上去。',
  9: '私下你在乎收尾和意義。事情做完卻不知道幫到誰，你會很快失去熱度；把工作接到具體的人，你才覺得值得。',
};

const YEAR_OUTER: Record<number, string> = {
  1: '對外這一年適合由你先踏出一步，把拖延的方向講成一個可開始的計畫。',
  2: '對外這一年，夥伴和傾聽會比單打獨鬥更有助力。',
  3: '對外這一年，表達和被看見的機會比較多，適合把想法講成作品。',
  4: '對外這一年適合打底，把散掉的步驟收成可累積的秩序。',
  5: '對外這一年變動較多，彈性會比死守舊行程更有用。',
  6: '對外這一年，責任和照顧的課題會比較明顯，界線要一起談。',
  7: '對外這一年適合沉澱、複盤，少做表面忙碌。',
  8: '對外這一年，成果和條件比較容易被攤開來談。',
  9: '對外這一年適合收尾，把未完成的段落結束，騰出下一輪空間。',
};

const YEAR_INNER: Record<number, string> = {
  1: '內在這一年想為自己做一次主，重要決定裡要聽得見你的聲音。',
  2: '內在這一年需要被好好對待，關係裡的委屈不宜再吞回去。',
  3: '內在這一年想被回應，沉默太久你會開始懷疑自己。',
  4: '內在這一年要的是可預期的節奏，承諾最好寫得清楚。',
  5: '內在這一年想透氣，行程裡要留得下轉身的縫。',
  6: '內在這一年容易先顧別人，記得把自己的休息也算進去。',
  7: '內在這一年想把事情想清楚，安靜不是退縮。',
  8: '內在這一年在乎掌控和公平，條件值得被談明白。',
  9: '內在這一年想把心放回真正重要的人和事。',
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

type MonthCategory = 'love' | 'career' | 'wealth';

const OUTER_MONTH_THEME: Record<MonthCategory, Record<number, string>> = {
  love: {
    1: '先開啟一段對話或訂一個小目標',
    2: '先傾聽，讓對方感到被在乎',
    3: '用輕鬆相處加溫，玩笑不要開太重',
    4: '用實際陪伴把安全感做出來',
    5: '安排新鮮行程，同時保留空間',
    6: '把關心放回日常需要',
    7: '深談價值觀，不必急著要答案',
    8: '把界線與分工談清楚',
    9: '整理舊情緒，把力氣留給重要的人',
  },
  career: {
    1: '提出新提案或啟動拖延的計畫',
    2: '尋求合作與回饋',
    3: '把作品或想法對外講清楚',
    4: '收斂流程與進度，先打底',
    5: '接彈性任務，並留行程緩衝',
    6: '承擔之前先談資源與分工',
    7: '進修、複盤，少做表面忙碌',
    8: '把握談判、報價或資源整合',
    9: '完成收尾與交接',
  },
  wealth: {
    1: '重設預算與收入目標',
    2: '把合作分潤或共同開支講清楚',
    3: '評估曝光帶來的工時與機會',
    4: '檢查固定支出，讓儲蓄自動化',
    5: '避免大額衝動消費，先留現金',
    6: '預留家庭相關開銷',
    7: '重大金錢決定多方比較，不急著定案',
    8: '爭取更好條件，並把風險寫進計畫',
    9: '清理訂閱、呆帳與不再需要的支出',
  },
};

const INNER_MONTH_THEME: Record<MonthCategory, Record<number, string>> = {
  love: {
    1: '先為自己做一次主，把想要的相處方式講出來',
    2: '被溫柔接住，確認對方有沒有被聽見',
    3: '被回應，把沒說完的感受講完',
    4: '可預期的陪伴，把約定寫進行事曆',
    5: '透氣，先講需要的空間再安排一起的時間',
    6: '照顧也想被照顧，付出要改成雙向',
    7: '沉澱，深談之後允許安靜',
    8: '對等，付出和界線值得被談清楚',
    9: '把心放回重要的人，舊情緒適合被整理',
  },
  career: {
    1: '帶頭，提出一個你願意掛名的方向',
    2: '合作安全感，先找能補位的人',
    3: '被聽見，把想法講成別人記得住的一句',
    4: '秩序，先把步驟寫下來再加速',
    5: '換空氣，任務裡留一點可調整的彈性',
    6: '少接下照顧責任，先談分工再答應',
    7: '把事情想透，留一段不被會議切開的時間',
    8: '結果可控，權責和資源先確認',
    9: '收尾和意義，把未完成的事收成一個段落',
  },
  wealth: {
    1: '為自己的目標留一筆，分開面子開銷和真心想做的事',
    2: '避免人情尷尬，共同開支用紀錄代替不好意思',
    3: '場合容易帶著走，先訂娛樂上限再赴約',
    4: '需要表格，固定支出先標出來再談彈性',
    5: '保留選擇，預備金比一時興致更重要',
    6: '開銷容易流向家人，先留下屬於你的額度',
    7: '研究夠了再決定，給比較設一個截止日',
    8: '掌控感，大額決定先寫下可承受範圍',
    9: '想分享之前，先守住自己的基本盤',
  },
};

const CONTRAST_MONTH_ACTION: Record<MonthCategory, Record<ContrastLevel, string>> = {
  love: {
    low: '同一種感情期待容易被放大，記得請對方提醒你',
    mild: '兩邊大致能互相翻譯，把沒說完的一句補上即可',
    medium: '外在表現和內在需要會輪流上場，先分開講清楚',
    high: '別人看見的你和私下的你差較多，真心需要被翻譯出來',
  },
  career: {
    low: '同一種工作節奏容易被放大，記得留一個能提醒你的人',
    mild: '外在角色和內在節奏大致合拍，換任務時仍值得先對齊期待',
    medium: '職場形象和內在節奏不完全同一套，先決定這個月要被看成哪一面',
    high: '外在角色容易蓋過內在需求，先問你能不能長期忍受這個月的節奏',
  },
  wealth: {
    low: '同一種花錢習慣容易被放大，記得請人幫你看一眼',
    mild: '金錢決定大致穩，偶爾仍會為了維持形象多花一筆',
    medium: '結帳前後容易一下想表現、一下想守成，先分開兩種動機',
    high: '金錢決定容易被內外拉扯，重大支出先隔夜再確認',
  },
};

export function buildMonthlyThirdSentence(
  category: MonthCategory,
  solarPM: number,
  lunarPM: number,
  level: ContrastLevel
): string {
  const outer = OUTER_MONTH_THEME[category][solarPM] ?? OUTER_MONTH_THEME[category][1];
  const inner = INNER_MONTH_THEME[category][lunarPM] ?? INNER_MONTH_THEME[category][1];
  const label = getContrastLevelLabel(level);
  const action = CONTRAST_MONTH_ACTION[category][level];
  return `外在個人月 ${solarPM} 要${outer}，內在個人月 ${lunarPM} 要${inner}，你的雙曆反差屬於${label}，${action}。`;
}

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

  const lunarPersonalYear = reduceToDigit(
    result.birthData.lunarMonth + result.birthData.lunarDay + 2027
  );

  const loveBody = [
    `外在【${solarTitle}】：${LOVE_OUTER[solarRoot] ?? LOVE_OUTER[1]}`,
    `內在【${lunarTitle}】：${LOVE_INNER[lunarRoot] ?? LOVE_INNER[1]}`,
    `雙曆反差 ${result.contrastIndex}%（${contrast.levelLabel}）。${pair.loveContrast}`,
    `外在【${solarTitle}】與內在【${lunarTitle}】這組，先把你真正要的靠近方式講成對方今天做得到的一個小動作。`,
  ];

  const careerBody = [
    `外在【${solarTitle}】：${CAREER_OUTER[solarRoot] ?? CAREER_OUTER[1]}`,
    `內在【${lunarTitle}】：${CAREER_INNER[lunarRoot] ?? CAREER_INNER[1]}`,
    `反差課題：${pair.workContrast}`,
    `留下或轉換之前，先問內在【${lunarTitle}】能不能接受外在【${solarTitle}】接下來三個月的工作節奏。`,
  ];

  const wealthBody = [
    `外在【${solarTitle}】：${WEALTH_OUTER[solarRoot] ?? WEALTH_OUTER[1]}`,
    `內在【${lunarTitle}】：${WEALTH_INNER[lunarRoot] ?? WEALTH_INNER[1]}`,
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
    const love = `${MONTH_LOVE[month.personalMonth] ?? MONTH_LOVE[1]} ${LUNAR_MONTH_LOVE[lunarMonth] ?? LUNAR_MONTH_LOVE[1]} ${buildMonthlyThirdSentence('love', month.personalMonth, lunarMonth, contrastLevel)}`;
    const career = `${MONTH_CAREER[month.personalMonth] ?? MONTH_CAREER[1]} ${LUNAR_MONTH_CAREER[lunarMonth] ?? LUNAR_MONTH_CAREER[1]} ${buildMonthlyThirdSentence('career', month.personalMonth, lunarMonth, contrastLevel)}`;
    const wealth = `${MONTH_WEALTH[month.personalMonth] ?? MONTH_WEALTH[1]} ${LUNAR_MONTH_WEALTH[lunarMonth] ?? LUNAR_MONTH_WEALTH[1]} ${buildMonthlyThirdSentence('wealth', month.personalMonth, lunarMonth, contrastLevel)}`;
    return {
      month: month.month,
      personalMonth: month.personalMonth,
      lunarPersonalMonth: lunarMonth,
      keyword: month.keyword,
      love,
      career,
      wealth,
      focus: `${month.month} 月外在個人月 ${month.personalMonth}、內在個人月 ${lunarMonth}。感情：${love} 事業：${career} 財運：${wealth}`,
    };
  });

  const yearlyOverview = `2027 年你對外走個人年 ${forecast.personalYear}，對內走個人年 ${lunarPersonalYear}。你的雙曆反差屬於${contrast.levelLabel}。${YEAR_OUTER[forecast.personalYear] ?? YEAR_OUTER[1]} ${YEAR_INNER[lunarPersonalYear] ?? YEAR_INNER[1]}`;

  return {
    title: '雙曆深度解析報告',
    summary: `外在你是【${solarTitle}】，內在你是【${lunarTitle}】，雙曆反差度 ${result.contrastIndex}%。僅供娛樂與自我探索參考。`,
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
      preview: yearlyOverview,
      themeTitle: forecast.themeTitle,
      overview: yearlyOverview,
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
    report.conflict.caption,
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
