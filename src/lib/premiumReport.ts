import {
  NUMBER_READINGS,
  getContrastLevel,
  getPersonaArchetypeTitle,
  reduceMaster,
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

const MONTH_PULL_LOVE: Record<number, { same: string; near: string; split: string }> = {
  1: {
    same: '這個月內外都想重新開始，適合一起訂一個小目標，也請對方提醒你別一次衝太快。',
    near: '這個月外在想啟動，內在節奏只差一步，先把新計畫講成對方做得到的一件事。',
    split: '這個月外在想開新局，內在卻另有節奏，先分開「我想開始」和「我現在需要什麼」。',
  },
  2: {
    same: '這個月內外都偏向靠近，傾聽會很有力量，也記得把自己的需要排進對話。',
    near: '這個月兩邊都還願意靠近，差在誰先開口；你先問一句，氣氛會比較軟。',
    split: '這個月一邊想連結、一邊想先顧自己，約會前先講你能給出的陪伴有多少。',
  },
  3: {
    same: '這個月內外都想被回應，輕鬆約會很好，沉重的一句也值得被講完。',
    near: '這個月表達欲接近，差在深淺；玩笑之後補一句你真正的感受。',
    split: '這個月一邊想熱鬧、一邊想安靜，先約定哪一段時間只聊天、不滑手機。',
  },
  4: {
    same: '這個月內外都要穩定，把約定寫進行事曆，也留一次不排計畫的相處。',
    near: '這個月兩邊都還能按表走，差在彈性；臨時變動先說原因。',
    split: '這個月一邊要確定、一邊想透氣，先守住一個固定約會，其餘保持彈性。',
  },
  5: {
    same: '這個月內外都想換空氣，新鮮行程可以排，獨處時段也要先講好。',
    near: '這個月兩邊都還能接受一點變化，差在速度；行程留一段空白比較不容易吵。',
    split: '這個月一邊想出門、一邊想守成，先講這次改變不會動到關係的底線。',
  },
  6: {
    same: '這個月內外都偏向照顧，家裡的事會變多，記得把付出改成輪流。',
    near: '這個月兩邊都還願意多給一點，差在誰先喊累；你先說自己的需要。',
    split: '這個月一邊想照顧人、一邊想先顧自己，家事先分好再決定誰留下。',
  },
  7: {
    same: '這個月內外都想沉澱，深談之後允許安靜，不必急著立刻有答案。',
    near: '這個月兩邊都還能慢下來，差在要不要講；你先丟一個真正想問的問題。',
    split: '這個月一邊想把話說深、一邊只想把日子過完，先約一段不被打擾的對話。',
  },
  8: {
    same: '這個月內外都在乎公平，界線和分工適合攤開來談，語氣放軟一點。',
    near: '這個月兩邊都還在乎對等，差在誰先讓；條件講清楚，再補一句你在乎這段關係。',
    split: '這個月一邊想把帳算清、一邊想先維持和平，金錢或家事分工先寫下來。',
  },
  9: {
    same: '這個月內外都想收心，舊情緒適合整理，把力氣留給真正重要的人。',
    near: '這個月兩邊都還能放下一些舊事，差在速度；你先結束一件拖著的小事。',
    split: '這個月一邊想告別、一邊還放不下，先講你要留下的是什麼、要結束的是什麼。',
  },
  10: {
    same: '這個月內外節奏再度靠近，適合把前九個月沒講完的期待重新講一次。',
    near: '這個月兩邊又走得比較近，差在要不要重啟；用一件小事確認彼此還在同一邊。',
    split: '這個月外在行程和內在心情又拉開，先檢查是不是又只顧場面、忘了自己。',
  },
  11: {
    same: '這個月內外都偏向收斂，適合把關係裡反覆出現的模式講成一句共同約定。',
    near: '這個月兩邊都還能一起盤點，差在誰先承認累；你先講一件你需要被分擔的事。',
    split: '這個月一邊想把關係顧好、一邊已經想休息，先排一個只屬於你的晚上。',
  },
  12: {
    same: '這個月內外都想把一年收乾淨，適合感謝，也適合結束不再適合的相處方式。',
    near: '這個月兩邊都還能一起回看，差在要不要說出口；你先講一件今年被好好對待的事。',
    split: '這個月一邊想熱鬧過節、一邊想安靜收尾，先講你今年真正想被記得的一件事。',
  },
};

const MONTH_PULL_CAREER: Record<number, { same: string; near: string; split: string }> = {
  1: {
    same: '這個月內外都想啟動，提案可以送出，也請一位同事幫你看有沒有漏掉的風險。',
    near: '這個月外在想開工，內在只差一步，先交出一個你願意掛名的小版本。',
    split: '這個月外在被期待衝刺，內在節奏不同，先確認這份新任務你能不能連做三週。',
  },
  2: {
    same: '這個月內外都需要合作，找能補位的人，比自己扛完整份比較穩。',
    near: '這個月兩邊都還能配合，差在誰先開口求助；你先約一次對進度。',
    split: '這個月一邊要團隊、一邊想自己做完，先講哪些部分你需要支援。',
  },
  3: {
    same: '這個月內外都想被看見，簡報或作品可以曝光，重點只留一個。',
    near: '這個月兩邊都還能對外說話，差在準備程度；先講結論，細節放附件。',
    split: '這個月一邊要曝光、一邊想先想清楚，對外場合只承諾你已經做完的部分。',
  },
  4: {
    same: '這個月內外都要秩序，把文件和進度收斂，打底比擴張重要。',
    near: '這個月兩邊都還能按表，差在細節；先鎖三個不可改的節點。',
    split: '這個月一邊要流程、一邊被臨時任務拉開，先保護既有進度再接新的。',
  },
  5: {
    same: '這個月內外都接受變動，彈性任務可以接，行程一定要留緩衝。',
    near: '這個月兩邊都還能調整，差在幅度；一次只改一件事。',
    split: '這個月一邊被要求穩定交付、一邊想換方法，先保住截止日再實驗。',
  },
  6: {
    same: '這個月內外都容易接下照顧責任，答應之前先談分工。',
    near: '這個月兩邊都還願意支援團隊，差在負荷；你先講你能做到哪裡。',
    split: '這個月一邊被交付雜事、一邊想專心本業，雜事先排進固定時段。',
  },
  7: {
    same: '這個月內外都適合複盤，少做表面忙碌，把判斷寫成別人用得上的結論。',
    near: '這個月兩邊都還能慢下來想，差在要不要輸出；截止前交出一頁重點。',
    split: '這個月一邊被會議切碎、一邊想深度工作，先保住一段不被打擾的時間。',
  },
  8: {
    same: '這個月內外都在乎結果，談判或報價可以推進，風險寫進計畫。',
    near: '這個月兩邊都還能談條件，差在底線；先寫下你不退的那一條。',
    split: '這個月一邊要成績、一邊擔心失控，先確認權責再加碼。',
  },
  9: {
    same: '這個月內外都想收尾，交接做完，下一階段才有空間。',
    near: '這個月兩邊都還能結束舊案，差在速度；先清掉一件最占心的待辦。',
    split: '這個月一邊被催新案、一邊還在收舊帳，先把未完成的段落標出來。',
  },
  10: {
    same: '這個月內外節奏再度靠近，適合把年中沒做完的提案重新排一次優先。',
    near: '這個月兩邊又走得比較近，差在要不要重啟；挑一件還值得做的事先動。',
    split: '這個月外在行程和內在力氣又拉開，先停掉一件不再重要的忙碌。',
  },
  11: {
    same: '這個月內外都偏向盤點，適合把反覆加班的原因講成一個可改的做法。',
    near: '這個月兩邊都還能一起檢討，差在誰先承認瓶頸；你先提出一個小修正。',
    split: '這個月一邊要趕年底、一邊已經透支，先保住睡眠再談加速。',
  },
  12: {
    same: '這個月內外都想把一年收乾淨，交接、感謝和明年第一件事先分開寫。',
    near: '這個月兩邊都還能一起收尾，差在要不要說出口；你先完成一件拖過季的事。',
    split: '這個月一邊要應付尾牙和交付、一邊想安靜結束，先把必要出場和可拒絕的局分開。',
  },
};

const MONTH_PULL_WEALTH: Record<number, { same: string; near: string; split: string }> = {
  1: {
    same: '這個月內外都想重設預算，先寫年度必要開銷，再談想開始的新目標。',
    near: '這個月兩邊都還能一起看帳，差在要不要動手；先改一個固定扣款。',
    split: '這個月一邊想為新計畫撥錢、一邊想先守成，新目標先設上限。',
  },
  2: {
    same: '這個月內外都在乎人情帳，共同開支先講清楚誰出多少。',
    near: '這個月兩邊都還能把帳談開，差在不好意思；用紀錄代替口頭約定。',
    split: '這個月一邊想維持關係、一邊心疼支出，邀約前先講預算。',
  },
  3: {
    same: '這個月內外都容易被場合帶著走，娛樂和曝光先訂上限再赴約。',
    near: '這個月兩邊都還能為有趣的事花錢，差在金額；先問這筆是必要還是興致。',
    split: '這個月一邊想被看見、一邊想把錢留住，形象開銷和必要開銷分開記。',
  },
  4: {
    same: '這個月內外都要秩序，固定支出先標出來，儲蓄盡量自動化。',
    near: '這個月兩邊都還能按表存錢，差在執行；先把轉帳日期定下來。',
    split: '這個月一邊要守預算、一邊出現臨時開銷，先動用預備金並記一筆。',
  },
  5: {
    same: '這個月內外都容易跟著變動花錢，先留現金水位再追新機會。',
    near: '這個月兩邊都還能接受一點彈性，差在衝動；大額消費先隔一夜。',
    split: '這個月一邊想抓住機會、一邊需要安全感，先算最壞情況再決定。',
  },
  6: {
    same: '這個月內外都容易為家人或責任支出，先留下屬於你的額度。',
    near: '這個月兩邊都還願意多給一點，差在界線；先講你能支援的上限。',
    split: '這個月一邊要顧家用、一邊想留自己的錢，兩筆預算分開。',
  },
  7: {
    same: '這個月內外都適合慢決策，重大金錢事先比較，不急著簽約。',
    near: '這個月兩邊都還能再看一眼，差在截止；給比較設一個日期。',
    split: '這個月一邊被催決定、一邊還想再研究，資料夠了就做一個小決定。',
  },
  8: {
    same: '這個月內外都在乎條件，有機會談到更好安排，風險先寫下來。',
    near: '這個月兩邊都還能談價或談分潤，差在底線；先寫可承受範圍。',
    split: '這個月一邊想爭取更好條件、一邊怕關係變僵，條件和人情分開談。',
  },
  9: {
    same: '這個月內外都適合清理，訂閱、呆帳和不再需要的支出可以結束。',
    near: '這個月兩邊都還能一起收帳，差在速度；先停掉一筆最不值得的扣款。',
    split: '這個月一邊想分享或送禮、一邊要守基本盤，先留下生活費再決定給多少。',
  },
  10: {
    same: '這個月內外節奏再度靠近，適合把前九個月的超支項目重新看一次。',
    near: '這個月兩邊又走得比較近，差在要不要調整；先改一個反覆超支的習慣。',
    split: '這個月外在開銷和內在安全感又拉開，先核對這個月真正必要的三筆。',
  },
  11: {
    same: '這個月內外都偏向盤點，年底大額計畫先寫進預算，不靠感覺決定。',
    near: '這個月兩邊都還能一起看年底開銷，差在誰先喊停；你先訂一個上限。',
    split: '這個月一邊要應付節慶、一邊想把錢守住，禮物預算先講好。',
  },
  12: {
    same: '這個月內外都想把一年的帳收乾淨，該收的款項和該停的扣款一起處理。',
    near: '這個月兩邊都還能一起結算，差在要不要動手；先完成一筆對帳。',
    split: '這個月一邊想犒賞自己、一邊擔心明年，犒賞先設上限再花。',
  },
};

function monthRelation(solarPM: number, lunarPM: number): 'same' | 'near' | 'split' {
  const gap = Math.abs(solarPM - lunarPM);
  const wrapped = Math.min(gap, 9 - gap);
  if (wrapped === 0) return 'same';
  if (wrapped <= 2) return 'near';
  return 'split';
}

function monthlyPull(
  table: Record<number, { same: string; near: string; split: string }>,
  month: number,
  solarPM: number,
  lunarPM: number
): string {
  const relation = monthRelation(solarPM, lunarPM);
  return table[month]?.[relation] ?? table[1].same;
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
    const love = `${MONTH_LOVE[month.personalMonth] ?? MONTH_LOVE[1]} ${LUNAR_MONTH_LOVE[lunarMonth] ?? LUNAR_MONTH_LOVE[1]} ${monthlyPull(MONTH_PULL_LOVE, month.month, month.personalMonth, lunarMonth)}`;
    const career = `${MONTH_CAREER[month.personalMonth] ?? MONTH_CAREER[1]} ${LUNAR_MONTH_CAREER[lunarMonth] ?? LUNAR_MONTH_CAREER[1]} ${monthlyPull(MONTH_PULL_CAREER, month.month, month.personalMonth, lunarMonth)}`;
    const wealth = `${MONTH_WEALTH[month.personalMonth] ?? MONTH_WEALTH[1]} ${LUNAR_MONTH_WEALTH[lunarMonth] ?? LUNAR_MONTH_WEALTH[1]} ${monthlyPull(MONTH_PULL_WEALTH, month.month, month.personalMonth, lunarMonth)}`;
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

  const yearlyOverview = `2027 年你對外走個人年 ${forecast.personalYear}，對內走個人年 ${lunarPersonalYear}，屬於${contrast.levelLabel}。${YEAR_OUTER[forecast.personalYear] ?? YEAR_OUTER[1]} ${YEAR_INNER[lunarPersonalYear] ?? YEAR_INNER[1]} 每個月再對照看外在個人月和內在個人月是同拍、接近，還是拉開。`;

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
