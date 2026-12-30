/**
 * Content module for free results upgrade
 * 數字命理讀數內容模組 — 僅供娛樂與自我探索參考
 */

// ============================================================
// Types
// ============================================================

export type ReadingNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 11 | 22 | 33;

export interface NumberReading {
  number: ReadingNumber;
  title: string;            // 例：表達者
  rootNumber?: number;      // 大師數先有：11→2, 22→4, 33→6
  keywords: string[];       // 3–5 個
  outer: string;            // 陽曆外在：別人眼中的你，80–140 字
  inner: string;            // 陰曆內在：私下的渴望與課題，80–140 字
  innerLesson: string;      // 內在課題一句
  strengths: string[];      // 3 項
  blindspots: string[];     // 2–3 項
  love: string;             // 感情中的表現
  work: string;             // 工作中的表現
  social: string;           // 朋友與社交中的表現
  draft?: boolean;          // 未寫正式內容時為 true
}

export interface GridMeaning {
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  label: string;            // 沿用：1 開創、2 合作、3 表達、4 謀略、5 核心、6 責任、7 智慧、8 權威、9 理想
  meaning: string;
  once: string;
  multiple: string;         // ≥2 次
  missing: string;
  draft?: boolean;
}

export type ContrastLevel = "low" | "mild" | "medium" | "high";

export interface ContrastReading {
  level: ContrastLevel;
  levelLabel: string;       // 低反差／輕度反差／中度反差／高反差
  summary: string;
  love: string;
  work: string;
  social: string;
  quote: string;
  rarityNote?: string;
}

// ============================================================
// Number Readings — 12 numbers (draft placeholders)
// ============================================================

// Titles from existing LIFE_PATH_MEANINGS in destinyCalculator.ts
const TITLES: Record<ReadingNumber, string> = {
  1: '領袖數',
  2: '協調者',
  3: '表達者',
  4: '建設者',
  5: '自由者',
  6: '養育者',
  7: '求真者',
  8: '掌權者',
  9: '人道者',
  11: '靈感大師',
  22: '大建築師',
  33: '大師導師',
};

/** Persona-style names for offer copy. Life path 1 uses 領袖者 so it matches 掌權者／自由者. */
const PERSONA_TITLES: Record<ReadingNumber, string> = {
  1: '領袖者',
  2: '協調者',
  3: '表達者',
  4: '建設者',
  5: '自由者',
  6: '養育者',
  7: '求真者',
  8: '掌權者',
  9: '人道者',
  11: '靈感大師',
  22: '大建築師',
  33: '大師導師',
};

export function getPersonaArchetypeTitle(lifePathNumber: number, fallback = '命格角色'): string {
  if (
    lifePathNumber === 1 || lifePathNumber === 2 || lifePathNumber === 3 || lifePathNumber === 4 ||
    lifePathNumber === 5 || lifePathNumber === 6 || lifePathNumber === 7 || lifePathNumber === 8 ||
    lifePathNumber === 9 || lifePathNumber === 11 || lifePathNumber === 22 || lifePathNumber === 33
  ) {
    return PERSONA_TITLES[lifePathNumber];
  }
  return fallback;
}

const ROOT_NUMBERS: Record<ReadingNumber, number | undefined> = {
  1: undefined,
  2: undefined,
  3: undefined,
  4: undefined,
  5: undefined,
  6: undefined,
  7: undefined,
  8: undefined,
  9: undefined,
  11: 2,
  22: 4,
  33: 6,
};

function createDraftReading(number: ReadingNumber): NumberReading {
  return {
    number,
    title: TITLES[number],
    rootNumber: ROOT_NUMBERS[number],
    keywords: [],
    outer: '',
    inner: '',
    innerLesson: '',
    strengths: [],
    blindspots: [],
    love: '',
    work: '',
    social: '',
    draft: true,
  };
}

// Full readings for numbers 1, 3, 8 (Round 5)
// Others remain as drafts
function createReading1(): NumberReading {
  return {
    number: 1,
    title: TITLES[1],
    rootNumber: ROOT_NUMBERS[1],
    keywords: ['獨立', '開創', '主導', '果斷'],
    outer: '別人眼中的你，是那個會先站出來的人。你習慣自己拿主意，不太喜歡被安排，遇到問題傾向直接動手解決。即使心裡沒把握，外表也常顯得有自信，因此容易被推到帶頭的位置。',
    inner: '內心深處，你很需要證明自己的能力，也渴望被認可為「有本事的人」。你不太習慣示弱，寧願自己扛，久了容易累，卻很少說出口。',
    innerLesson: '學會接受幫助，不等於失去主導權。',
    strengths: ['決斷快', '敢開路', '有責任扛事'],
    blindspots: ['固執', '聽不進意見', '容易覺得孤單'],
    love: '喜歡有主見的對象，但容易不自覺主導關係；學會問對方想要什麼，感情會更穩。',
    work: '適合能自主決定的角色或開創新項目；在層層指揮下容易感到受限。',
    social: '朋友常找你拿主意；偶爾放下主導，別人會更願意靠近你。',
    draft: false,
  };
}

function createReading3(): NumberReading {
  return {
    number: 3,
    title: TITLES[3],
    rootNumber: ROOT_NUMBERS[3],
    keywords: ['表達', '創意', '樂觀', '人緣'],
    outer: '你很容易成為人群中的亮點。說話有畫面、有幽默感，懂得把氣氛帶起來，別人也常覺得你樂觀、好相處。你對美感和創意有天分，喜歡把想法說出來或做出來。',
    inner: '內心其實比外表敏感。你很在意別人的反應，遇到低潮時可能用玩笑帶過，不想讓人看到脆弱的一面。有時點子很多，卻難以持續到完成。',
    innerLesson: '允許自己不總是開心，真實的情緒也值得被表達。',
    strengths: ['溝通力強', '創意豐富', '能感染他人'],
    blindspots: ['三分鐘熱度', '逃避沉重話題', '情緒起伏'],
    love: '需要新鮮感和交流，喜歡一起玩、一起聊的關係；沉默或冷處理會讓你特別不安。',
    work: '適合需要創意、溝通、表現的工作，如內容、設計、業務、教學；重複性高的流程容易讓你失去動力。',
    social: '朋友多、話題多，是聚會的開心果；要留意說話太快時，可能忽略別人的感受。',
    draft: false,
  };
}

function createReading8(): NumberReading {
  return {
    number: 8,
    title: TITLES[8],
    rootNumber: ROOT_NUMBERS[8],
    keywords: ['企圖心', '掌控', '成果', '現實感'],
    outer: '你給人能幹、有目標的印象。重視效率與結果，面對資源、金錢或決策時相當實際，別人常覺得你可靠，也很有企圖心。',
    inner: '內心渴望穩定與掌控感，害怕失控或被看輕。你對自己要求很高，常常把壓力藏起來，用「再努力一點」來換取安全感。',
    innerLesson: '價值不只來自成就，休息和關係也是你的一部分。',
    strengths: ['執行力強', '有商業判斷', '能承擔壓力'],
    blindspots: ['工作狂', '控制慾', '用成就衡量自己與他人'],
    love: '重視承諾與實際付出，但容易把關係經營得像專案；練習表達柔軟的一面，對方會更有安全感。',
    work: '適合管理、財務、創業或需要談判的位置；有機會發揮企圖心時最有動力。',
    social: '朋友覺得你能幹、有辦法，遇到大事會找你；偶爾展現不完美，友誼會更親近。',
    draft: false,
  };
}

// Full readings for numbers 2, 4, 5 (Round 6)
function createReading2(): NumberReading {
  return {
    number: 2,
    title: TITLES[2],
    rootNumber: ROOT_NUMBERS[2],
    keywords: ['敏銳', '合作', '直覺', '外交'],
    outer: '別人眼中的你，總是那個能緩和氣氛、聽懂言外之意的人。你很自然地站在中立位置，擅長觀察雙方需求，並找出雙贏的方案。在群體中你不搶鋒頭，卻常是關鍵的連結者。',
    inner: '內心其實很在意關係是否和諧，稍微的張力都會讓你不安。你習慣壓抑自己的需求去迁就別人，久了容易覺得委屈，卻又不想破壞關係而選擇默默吞下。',
    innerLesson: '表達自己的需求，不是自私，而是讓關係更長久。',
    strengths: ['共情力強', '善於調解', '直覺敏銳'],
    blindspots: ['優柔寡斷', '過度犧牲自己', '難以面對衝突'],
    love: '渴望深度的情感連結，容易為對方著想而忽略自己；學會直接說出想要什麼，關係會更平衡。',
    work: '適合需要協調、諮詢、人資、輔導的角色；在高壓對抗的環境容易感到耗損。',
    social: '朋友視你為傾訴對象，信任你的建議；記得也要分享自己的喜怒哀樂，讓友誼雙向流動。',
    draft: false,
  };
}

function createReading4(): NumberReading {
  return {
    number: 4,
    title: TITLES[4],
    rootNumber: ROOT_NUMBERS[4],
    keywords: ['務實', '穩重', '自律', '執行'],
    outer: '你給人踏實、可靠的印象。說到做到，不喜歡空談，習慣拆解目標一步步執行。面對混亂局面，你能迅速建立秩序，讓周圍人感到安心。',
    inner: '內心其實很需要確定感，未知的變數會讓你焦慮。你對自己要求極高，害怕犯錯而不敢輕易嘗試新事物，有時會把「完美」當成保護色。',
    innerLesson: '允許自己犯錯，彈性比完美更能讓你走得遠。',
    strengths: ['執行力強', '抗壓性高', '守信用'],
    blindspots: ['固執不易變通', '焦慮過度', '難以放鬆'],
    love: '重視承諾與穩定，願意為關係付出實際行動；但別讓「負責」變成單方面的付出，適度撒嬌會讓關係更輕鬆。',
    work: '適合工程、專案管理、財務、行政等需要嚴謹邏輯的領域；過度僵化的流程會限制你的發揮。',
    social: '朋友覺得你靠譜，有難處會找你；偶爾參加不按牌理出牌的活動，會發現生活更多彩。',
    draft: false,
  };
}

function createReading5(): NumberReading {
  return {
    number: 5,
    title: TITLES[5],
    rootNumber: ROOT_NUMBERS[5],
    keywords: ['自由', '變化', '適應', '體驗'],
    outer: '你像風一樣，讓人感受到無限的可能。好奇心強，喜歡嘗試新事物、認識新朋友、去從未去過的地方。你的生命力在於流動，靜止反而讓你感到窒息。',
    inner: '內心渴望真正的自由，不是逃避責任，而是擁有選擇的權利。你害怕被定義、被框架限制，有時會在關係或工作快要深入時，不自覺地想抽離。',
    innerLesson: '承諾不等於束縛，深耕一件事也能體驗另一種自由。',
    strengths: ['適應力極強', '人生體驗豐富', '帶來新視野'],
    blindspots: ['缺乏持久力', '逃避深度責任', '容易冲動決定'],
    love: '需要給彼此空間的關係，太黏膩會想逃；找到願意陪你冒險、也尊重你獨處時間的伴侶最長久。',
    work: '適合行銷、媒體、旅遊、創業、自由業等多變領域；固定班表、重複性高的工作會讓你快速倦怠。',
    social: '朋友圈廣闊、話題豐富，是聚會的開啟者；留意別只停留在表面熱絡，偶爾深度交心會讓友誼更厚實。',
    draft: false,
  };
}

// Full readings for numbers 6, 7, 9 (Round 7)
function createReading6(): NumberReading {
  return {
    number: 6,
    title: TITLES[6],
    rootNumber: ROOT_NUMBERS[6],
    keywords: ['關懷', '責任', '和諧', '服務'],
    outer: '別人眼中的你，總是那個願意伸出援手、照顧周圍情緒的人。你自然地承擔起團隊、家庭的潤滑劑角色，讓環境保持和諧。你的溫柔讓人感到安全，也容易被視為可依靠的港灣。',
    inner: '內心深處，你很害怕失去連結，也害怕自己的付出不被看見。你習慣把別人的需求放在第一位，久了容易覺得自己被掏空，卻不善於開口求助。',
    innerLesson: '照顧自己，才有能力持續照顧別人。',
    strengths: ['共情力強', '責任感強', '擅長調和關係'],
    blindspots: ['過度犧牲自己', '難以拒絕', '容易陷入控制慾'],
    love: '願意為伴侶付出一切，但容易忽略自己的感受；學會表達不滿、設定界線，愛會更健康長久。',
    work: '適合教學、醫療、輔導、人資、行政等服務導向領域；純競爭、缺乏人情味的環境會讓你感到空虛。',
    social: '朋友視你為知心大姐/大哥，有求必應；記得也要讓朋友照顧你，雙向給予才平衡。',
    draft: false,
  };
}

function createReading7(): NumberReading {
  return {
    number: 7,
    title: TITLES[7],
    rootNumber: ROOT_NUMBERS[7],
    keywords: ['思考', '洞察', '靈性', '獨立'],
    outer: '你給人深沉、神秘、聰明的印象。不愛表面功夫，喜歡鑽研事物本質，說話往往一針見血。在喧囂場合你傾向觀察而非參與，安靜中藏著銳利的洞察力。',
    inner: '內心其實很孤獨，渴望被真正理解，卻又習慣把心門關上。你不斷在內省、分析、追尋真理，有時會陷入過度思考的漩渦，難以行動。',
    innerLesson: '理解不等於體驗，允許自己不完美地行動。',
    strengths: ['分析力強', '直覺敏銳', '專注度高'],
    blindspots: ['過度分析導致行動癱瘓', '難以信任他人', '容易陷入孤立'],
    love: '需要精神共鳴的伴侶，表面熱鬧不如深度對話；敞開心扉很難，但一旦信任便極其忠誠。',
    work: '適合研究、分析、策略、技術、哲學、靈性等需深度思考的領域；高度社交、表演性質的工作會消耗你。',
    social: '朋友少但深，偏好小圈子深度交流；偶爾主動參與輕鬆場合，能平衡內心的嚴肅感。',
    draft: false,
  };
}

function createReading9(): NumberReading {
  return {
    number: 9,
    title: TITLES[9],
    rootNumber: ROOT_NUMBERS[9],
    keywords: ['博愛', '包容', '理想', '完成'],
    outer: '你給人寬廣、溫暖、有大愛的印象。關心社會議題，願意為弱勢發聲，眼光不只盯著眼前利益，而是看向長遠的善。你的包容力讓不同背景的人都感到被接納。',
    inner: '內心藏著強烈的理想與完美主義，現實落差常讓你感到痛心。你渴望改變世界，卻有時因力有未逮而陷入無力感，也容易因過度給予而透支自己。',
    innerLesson: '接納不完美的世界，微光也能照亮角落。',
    strengths: ['視野開闊', '同理心強', '能啟發他人'],
    blindspots: ['理想過高易失望', '難以放下過往', '容易情緒化'],
    love: '渴望靈魂層面的共鳴，願為愛付出一切；但別讓「拯救對方」取代平等的愛，學會保留給自己的空間。',
    work: '適合非營利、教育、醫療、藝術、跨文化交流等服務大眾的領域；純逐利環境會讓你失去動力。',
    social: '朋友來自各行各業，你是群體的凝聚者；留意別因想幫所有人而耗盡自己，真正的博愛始於自愛。',
    draft: false,
  };
}

// Full readings for master numbers 11, 22, 33 (Round 8)
function createReading11(): NumberReading {
  return {
    number: 11,
    title: TITLES[11],
    rootNumber: ROOT_NUMBERS[11],
    keywords: ['靈感', '直覺', '啟發', '敏感'],
    outer: '你給人極具感染力、直覺敏銳的印象。不需要邏輯推導，你常能瞬間洞察事物本質，說話或創作時帶著一種「被啟示」的光芒。周圍人會覺得你很特殊，彷彿能接收到別人收不到的訊號。',
    inner: '內心極度敏感，像沒有保護層的天線，接收到的資訊量遠超常人。這份天賦讓你痛苦也讓你發光——你很容易被情緒淹沒，也容易因太能感受而不敢行動。',
    innerLesson: '敏感是天線，不是弱點；學會接地氣，靈感才能落地生根。',
    strengths: ['直覺極強', '能啟發他人', '靈性連結深'],
    blindspots: ['情緒起伏大', '容易過度理想化', '難以處理瑣碎現實'],
    love: '渴望靈魂共振的關係，表面和諧不夠；需要伴侶接納你的敏感，也願意陪你一起成長。',
    work: '適合藝術、創作、諮商、靈性、教學、治療等需直覺與共鳴的領域；高度結構化、缺乏彈性的環境會讓你窒息。',
    social: '朋友被你的深度吸引，常找你傾聽或尋求啟發；留意保護能量邊界，別讓自己成為情緒垃圾桶。',
    draft: false,
  };
}

function createReading22(): NumberReading {
  return {
    number: 22,
    title: TITLES[22],
    rootNumber: ROOT_NUMBERS[22],
    keywords: ['願景', '建構', '實踐', '大局'],
    outer: '你給人腳踏實地卻眼光極遠的印象。不只會做夢，更會把宏大藍圖拆解成可執行的步驟，一步步建構出來。在團隊中你是那個能把不可能變成可能的關鍵人物。',
    inner: '內心背負著「要成就大事」的使命感，這份壓力既是動力也是枷鎖。你害怕辜負潛能，也害怕過程中失控，有時會因太追求完美而遲遲不敢啟動。',
    innerLesson: '偉大是累積出來的，允許不完美的開始。',
    strengths: ['願景與執行並重', '能整合資源', '抗壓性極高'],
    blindspots: ['自我要求過高', '難以授權', '容易忽略身心訊號'],
    love: '需要共同願景的伴侶，單純情感不足以支撐長久；雙向成長、並肩建設未來是你的愛語言。',
    work: '適合創業、建築、工程、系統設計、社會企業等需長遠規劃與落地的領域；純執行無自主權的角色會讓你感到受限。',
    social: '朋友視你為可靠的大腦與後盾；偶爾放下建設者姿態，單純享受當下，會讓關係更輕鬆。',
    draft: false,
  };
}

function createReading33(): NumberReading {
  return {
    number: 33,
    title: TITLES[33],
    rootNumber: ROOT_NUMBERS[33],
    keywords: ['慈悲', '教導', '療癒', '無條件'],
    outer: '你給人如父母般溫柔包容、願意無條件給予的印象。自然地成為他人成長的催化劑，不需要刻意教導，你的存在本身就是一種療癒。人們在你身邊會感到被接納、被看見。',
    inner: '內心藏著極深的慈悲，也因為太能感受他人的痛，常背負超出自身承受的情緒重量。你渴望服務大眾，卻容易在給予中迷失自己，忘記自己也需要被照顧。',
    innerLesson: '先療癒自己，你的愛才能流得更遠、更久。',
    strengths: ['同理心極強', '自然療癒他人', '能激發人性光輝'],
    blindspots: ['過度犧牲', '難以設定界線', '容易陷入救世主情結'],
    love: '愛是你的母語，但別讓「拯救」取代平等；健康的關係是雙向滋養，不是單向輸血。',
    work: '適合教育、醫療、輔導、社會工作、靈性引導等服務生命的領域；純競爭、缺乏人文關懷的環境會消耗你的靈魂。',
    social: '你是群體的靈性錨點，朋友在低潮時最想見到你；記得也要找人能讓你卸下甲胄、單純做回自己。',
    draft: false,
  };
}

export const NUMBER_READINGS: Record<ReadingNumber, NumberReading> = {
  1: createReading1(),
  2: createReading2(),
  3: createReading3(),
  4: createReading4(),
  5: createReading5(),
  6: createReading6(),
  7: createReading7(),
  8: createReading8(),
  9: createReading9(),
  11: createReading11(),
  22: createReading22(),
  33: createReading33(),
};

// ============================================================
// Grid Meanings — 1–9 (full content for Round 10)
// ============================================================

const GRID_LABELS: Record<number, string> = {
  1: '開創',
  2: '合作',
  3: '表達',
  4: '謀略',
  5: '核心',
  6: '責任',
  7: '智慧',
  8: '權威',
  9: '理想',
};

function createGridMeaning1(): GridMeaning {
  return {
    number: 1,
    label: GRID_LABELS[1],
    meaning: '代表開創力、獨立性與主動行動。位於九宮格左下角，屬水、屬坎卦，象徵啟動與突破。',
    once: '你有獨立思考的習慣，遇事愛親力親為。起步有衝勁，但持久力需要培養。',
    multiple: '極強的領袖特質，天生敢於開創新局面。多次出現表示你不怕從零開始，甚至享受「開荒」的過程。留意別因太自主而忽略團隊協作。',
    missing: '較缺乏主動啟動的習慣，習慣等待指示或跟隨既有框架。嘗試主導小專案、養成「自己決定」的習慣，能喚醒這股能量。',
    draft: false,
  };
}

function createGridMeaning2(): GridMeaning {
  return {
    number: 2,
    label: GRID_LABELS[2],
    meaning: '代表合作、敏感度與直覺連結。位於九宮格正上方，屬土、屬坤卦，象徵包容與調和。',
    once: '你能感受他人情緒，願意配合團隊。但有時為討好他人而壓抑自己，需學會表達界線。',
    multiple: '極高的共情力與外交智慧，是團隊潤滑劑。多次出現表示你天生懂得雙贏，適合諮詢、協調、輔導類工作。注意別過度犧牲自己。',
    missing: '較不習慣主動配合或感受他人需求，傾向獨立行事。練習傾聽不打斷、觀察非語言訊號，能發展這面向。',
    draft: false,
  };
}

function createGridMeaning3(): GridMeaning {
  return {
    number: 3,
    label: GRID_LABELS[3],
    meaning: '代表表達力、創意與樂觀傳播。位於九宮格右上角，屬木、屬震卦，象徵生發與聲音。',
    once: '你擅長用語言或藝術表達自己，社交場合輕鬆。但有時三分鐘熱度，難以深耕。',
    multiple: '天生的傳播者與創意源泉，說話有感染力、寫作/表演有天分。多次出現適合媒體、教學、行銷、藝術創作。留意情緒起伏對表達的影響。',
    missing: '較不習慣主動表達，傾向內斂或用行動代替言語。嘗試寫日記、錄影分享、學習一項表達技巧（如簡報、繪圖），能打開這條通路。',
    draft: false,
  };
}

function createGridMeaning4(): GridMeaning {
  return {
    number: 4,
    label: GRID_LABELS[4],
    meaning: '代表謀略、秩序與務實執行。位於九宮格左上角，屬木、屬巽卦，象徵滲透與規劃。',
    once: '你做事有條理，偏好有計畫地行動。但偶爾會因追求完美而遲遲不敢開始。',
    multiple: '極強的系統思維與執行力，能把複雜目標拆解為可落地的步驟。多次出現適合工程、專案管理、財務規劃、行政法務。注意別因太謀略而失去彈性。',
    missing: '較缺乏長期規劃習慣，傾向即興應變。學習使用待辦清單、甘特圖、年度規劃等工具，能補足這面向。',
    draft: false,
  };
}

function createGridMeaning5(): GridMeaning {
  return {
    number: 5,
    label: GRID_LABELS[5],
    meaning: '代表核心自我、自由意志與轉化樞紐。位於九宮格正中央，屬土、屬中宮，象徵平衡與變通。',
    once: '你有明確的自我認知，知道自己想要什麼。但面對變化時可能猶豫，需練習果斷轉向。',
    multiple: '極強的適應力與自我整合能力，能在混亂中找到核心節奏。多次出現表示你是變化的掌舵者，適合創業、跨域、危機處理。留意別因太常變動而缺乏深度累積。',
    missing: '較容易迷失在環境期待中，難以辨識真實的自我需求。定期獨處靜心、嘗試新體驗、記錄「我真正想要什麼」，能喚醒核心能量。',
    draft: false,
  };
}

function createGridMeaning6(): GridMeaning {
  return {
    number: 6,
    label: GRID_LABELS[6],
    meaning: '代表責任、關懷與和諧建構。位於九宮格右下角，屬金、屬乾卦，象徵堅守與庇護。',
    once: '你願意為親友承擔責任，重視家庭與承諾。但有時分不清「責任」與「控制」，需學會放手。',
    multiple: '天生的守護者與服務者，極重情義、守承諾。多次出現適合教學、醫療、人資、家庭顧問。注意別因過度負責而透支自己，設定界線是更高階的愛。',
    missing: '較不習慣主動承擔照顧角色，傾向保持距離。嘗試照顧植物/寵物、定期關懷長輩、參與志工，能發展這份溫柔力量。',
    draft: false,
  };
}

function createGridMeaning7(): GridMeaning {
  return {
    number: 7,
    label: GRID_LABELS[7],
    meaning: '代表智慧、內省與靈性洞察。位於九宮格正中右，屬金、屬兌卦，象徵喜悅與銳利分辨。',
    once: '你喜歡獨自思考，擅長分析問題本質。但有時過度分析導致行動遲緩，需練習「不完美行動」。',
    multiple: '深度思考者與洞察家，直覺敏銳、邏輯嚴密。多次出現適合研究、策略、技術架構、哲學靈性。留意別陷入智力迷宮，定期接地氣、做體力活動能平衡。',
    missing: '較不習慣深度內省，傾向相信表象或權威說法。養成「每天一個為什麼」提問習慣、閱讀深度書籍、練習冥想，能開啟智慧之門。',
    draft: false,
  };
}

function createGridMeaning8(): GridMeaning {
  return {
    number: 8,
    label: GRID_LABELS[8],
    meaning: '代表權威、資源掌控與成果導向。位於九宮格左中，屬土、屬艮卦，象徵停止與厚積。',
    once: '你有經營資源的直覺，重視效率與結果。但有時為求成果而忽略過程中的人情味。',
    multiple: '強大的商業判斷力與掌控力，能整合資源創造價值。多次出現適合創業、投資、高階管理、談判。注意別用成就衡量一切關係，適度示弱反而更有領導魅力。',
    missing: '較缺乏掌控資源的經驗，傾向順從安排。學習理財、嘗試小規模專案負責人、觀察決策者思維，能累積權威能量。',
    draft: false,
  };
}

function createGridMeaning9(): GridMeaning {
  return {
    number: 9,
    label: GRID_LABELS[9],
    meaning: '代表理想、博愛與完成圓滿。位於九宮格正中上，屬火、屬離卦，象徵光明與依附。',
    once: '你心懷美好願景，願意為大眾利益付出。但理想與現實落差可能讓你失望，需學會在微光中前行。',
    multiple: '極高的理想主義與普世愛心，視野超越個人得失。多次出現適合非營利、教育、醫療、藝術、跨文化推廣。留意別因想拯救所有人而耗盡自己，自我關愛是長久服務的前提。',
    missing: '較少自然展現利他關懷，傾向關注眼前利益。參與公益活動、接觸不同社群故事、練習「不求回報的小善舉」，能喚醒博愛本性。',
    draft: false,
  };
}

export const GRID_MEANINGS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, GridMeaning> = {
  1: createGridMeaning1(),
  2: createGridMeaning2(),
  3: createGridMeaning3(),
  4: createGridMeaning4(),
  5: createGridMeaning5(),
  6: createGridMeaning6(),
  7: createGridMeaning7(),
  8: createGridMeaning8(),
  9: createGridMeaning9(),
};

// ============================================================
// Grid intro text
// ============================================================

export const GRID_INTRO = `
九宮格把你出生日期中出現的數字 1–9 放進九個位置，每一格代表一種性格面向，例如 1 是開創、2 是合作、5 是核心自我。數字出現越多次，代表這個面向越明顯；沒有出現的數字，則是你較少自然展現、可以慢慢發展的課題。陽曆九宮格偏向你外在表現的特質，陰曆九宮格偏向你內在的傾向。
`.trim();

// ============================================================
// Utility: reduce master numbers to root numbers
// ============================================================

/**
 * Reduce master numbers to their root numbers.
 * 11 → 2, 22 → 4, 33 → 6, others unchanged.
 */
export function reduceMaster(n: number): number {
  if (n === 11) return 2;
  if (n === 22) return 4;
  if (n === 33) return 6;
  return n;
}

// ============================================================
// Contrast level (stub — to be implemented in Round 4)
// ============================================================

/**
 * Get contrast level from index.
 * Four levels: low (0–14), mild (15–29), medium (30–39), high (40+)
 * This is a stub; will be fully implemented in Round 4.
 */
export function getContrastLevel(index: number): ContrastLevel {
  if (index >= 40) return 'high';
  if (index >= 30) return 'medium';
  if (index >= 15) return 'mild';
  return 'low';
}

/**
 * Get contrast level label in Traditional Chinese.
 */
export function getContrastLevelLabel(level: ContrastLevel): string {
  switch (level) {
    case 'low': return '低反差';
    case 'mild': return '輕度反差';
    case 'medium': return '中度反差';
    case 'high': return '高反差';
  }
}

/** Single source of truth for contrast percent → Traditional Chinese label. */
export function getContrastLevelLabelFromIndex(index: number): string {
  return getContrastLevelLabel(getContrastLevel(index));
}

/**
 * Build contrast reading from outer/inner life paths and index.
 * Round 12: Implemented with pair-specific content and golden lines.
 */
export function buildContrastReading(
  outerLP: number,
  innerLP: number,
  index: number
): ContrastReading {
  const level = getContrastLevel(index);
  const levelLabel = getContrastLevelLabel(level);

  // Reduce master numbers for pair lookup (contrast is computed on reduced)
  const outerReduced = reduceMaster(outerLP);
  const innerReduced = reduceMaster(innerLP);

  // Get pair-specific reading
  const pairReading = getPairReading(outerReduced, innerReduced, outerLP, innerLP);

  // Build summary based on level
  const summary = buildSummary(outerLP, innerLP, levelLabel, pairReading);

  return {
    level,
    levelLabel,
    summary,
    love: pairReading.love,
    work: pairReading.work,
    social: pairReading.social,
    quote: pairReading.quote,
    rarityNote: pairReading.rarityNote,
  };
}

interface PairReadingContent {
  love: string;
  work: string;
  social: string;
  quote: string;
  rarityNote?: string;
}

// Pair-specific readings (reduced numbers 1-9)
const PAIR_READINGS: Record<string, PairReadingContent> = {
  // Same number pairs (low contrast)
  '1-1': {
    love: '你內外一致都想主導，伴侶關係容易變成權力角力。學會輪流決定、分工合作，愛才能長久。',
    work: '極強的執行力與開創力，適合獨當一面的創業或專案主導。注意別因太自信而忽略團隊聲音。',
    social: '朋友視你為領袖，但久了可能覺得喘不過氣。偶爾示弱、聽聽別人建議，關係會更深。',
    quote: '獨行快，眾行遠；真正的領袖，懂得讓出舞台。',
    rarityNote: '內外同為 1，極強自主性，約 5% 人口。',
  },
  '2-2': {
    love: '雙方都極度在乎對方感受，卻都不說真心話。需要建立「安全表達」機制，關係才能突破表面和諧。',
    work: '極佳的協調者與幕後推手，適合諮詢、輔導、人資、外交。缺乏主導慾時需找夥伴互補。',
    social: '是大家的傾聽者與調解者，但自己卻沒人傾聽。主動分享脆弱，能吸引真正懂你的朋友。',
    quote: '和諧不是沒有衝突，而是敢於在衝突中說出真心。',
    rarityNote: '內外同為 2，極高共情，約 6% 人口。',
  },
  '3-3': {
    love: '熱戀時光芒萬丈，但衝突來時都用幽默帶過。學會認真對話、不逃避沉重話題，感情才有深度。',
    work: '創意與表達力雙強，適合內容創作、教學、行銷、藝術。需克服三分鐘熱度，建立交付紀律。',
    social: '社交達人、氣氛製造者，朋友超多。留意別只做開心果，偶爾展現真實情緒，友誼更堅固。',
    quote: '真正的樂觀，是看清黑暗依然選擇發光。',
    rarityNote: '內外同為 3，強表達，約 5% 人口。',
  },
  '4-4': {
    love: '關係像經營專案，穩定但缺乏浪漫驚喜。安排「不按計畫」的約會，鬆綁彼此會更甜蜜。',
    work: '執行力與系統思維極強，適合工程、專案管理、財務、法務。彈性是你需要刻意練習的課題。',
    social: '朋友覺得你超靠譜，有難必幫。但你也需要有人幫你分擔，嘗試開口求助。',
    quote: '完美是成品的標準，不是過程的要求。',
    rarityNote: '內外同為 4，極強執行，約 6% 人口。',
  },
  '5-5': {
    love: '雙方都要空間，關係像風一樣來去自如。約定「固定連結時間」與「自由獨處時間」雙軌並行。',
    work: '極高適應力與變化管理能力，適合創業、媒體、旅遊、自由業。缺乏深耕時易成「萬金油、樣樣鬆」。',
    social: '朋友圈極廣、話題無窮。深度連結需要慢火細燉，試著固定幾個核心圈定期深聊。',
    quote: '自由不是想做什麼就做什麼，而是不想做什麼就能不做。',
    rarityNote: '內外同為 5，極強適應，約 4% 人口。',
  },
  '6-6': {
    love: '雙向付出、極度照顧，卻都不說累。設定「各自充電日」，愛才能長流水。',
    work: '服務導向極強，適合教育、醫療、輔導、行政。需警惕過度負責導致燃盡，學會授權。',
    social: '大家的大姐/大哥、知心姊妹/兄弟。記得也要有能讓你卸下甲胄的安全圈。',
    quote: '愛不是犧牲自己成全對方，而是兩個完整的人互相滋養。',
    rarityNote: '內外同為 6，極強責任感，約 6% 人口。',
  },
  '7-7': {
    love: '精神共鳴極深，但實體親密與生活瑣事常被忽略。安排「不思考、只感受」的相處時間。',
    work: '深度思考與研究能力極強，適合學術、策略、技術架構、靈性。需強迫自己定期輸出成果。',
    social: '朋友少但極深，偏好小圈子深度對話。偶爾參加輕鬆聚會，平衡內心嚴肅感。',
    quote: '理解世界不等於體驗世界，行動才是驗證真理的唯一路徑。',
    rarityNote: '內外同為 7，極強洞察，約 4% 人口。',
  },
  '8-8': {
    love: '關係像合併案，條件談妥才啟動。記得愛不是交易，試著用「感受」而非「價值」評估關係。',
    work: '商業判斷與資源整合極強，適合創業、投資、高管、談判。示弱反而能吸引更忠誠的夥伴。',
    social: '朋友視你為靠山與智囊。展現不完美一面，關係會從「利用」轉向「信賴」。',
    quote: '真正的權力，不是控制一切，而是不怕失去控制。',
    rarityNote: '內外同為 8，極強掌控力，約 5% 人口。',
  },
  '9-9': {
    love: '靈魂伴侶感極強，但理想過高易互相失望。接納彼此平凡，愛才落地生根。',
    work: '理想與服務並重，適合非營利、教育、醫療、藝術、跨文化。自我關愛是長久服務的前提。',
    social: '各行各業都有朋友，你是群體凝聚者。留意別因想幫所有人而耗盡自己。',
    quote: '改變世界從改變身邊一個人開始，那個人可以是你自己。',
    rarityNote: '內外同為 9，極強博愛，約 4% 人口。',
  },

  // High contrast pairs (examples - key combinations)
  '1-8': {
    love: '外在想主導（1），內在想掌控（8），雙重權力慾在關係中碰撞。學會「分領域主導」、不干涉對方專業，才能雙贏。',
    work: '開創力（1）加掌控力（8）= 極強創業者基因。適合自主創業、高階管理。注意別因太強勢而流失人才。',
    social: '朋友覺得你有魄力、有辦法，但也覺得難親近。偶爾展現軟肋，魅力加倍。',
    quote: '領導不是站在最前面，而是讓每個人都站在適合的位置發光。',
    rarityNote: '1 與 8 同屬陽數，外在內在皆強勢，常見於創業者。',
  },
  '8-1': {
    love: '外在展現掌控（8），內在渴望主導（1），表裡如一的強勢型人格。伴侶需要同等強度或極高包容度。',
    work: '資源整合（8）服務於開創願景（1），適合連續創業者、集團掌舵者。授權是破局關鍵。',
    social: '天生的領袖氣場，朋友自然追隨。主動分享決策權，團隊凝聚力更強。',
    quote: '真正的王者，懂得讓位給更合適的人。',
    rarityNote: '8 外在、1 內在，典型領袖型，約 3% 人口。',
  },
  '2-7': {
    love: '外在合作（2），內在獨處思考（7），陪伴時心不在焉。約定「高品質陪伴」與「絕對獨處」雙時段。',
    work: '共情力（2）加洞察力（7）= 絕佳諮詢師/策略師/產品經理。需克服優柔寡斷與過度分析。',
    social: '表面好相處、實則深藏不露。少數真正懂你的朋友，是你最寶貴的資產。',
    quote: '懂人不等於被懂，真正的連結始於敢於被看見。',
    rarityNote: '2 與 7 陰陽互補，常見於諮商、策略領域。',
  },
  '7-2': {
    love: '外在深沉（7），內在渴望連結（2），給人高冷實則渴望被懂。主動說出「我需要你」，關係會質變。',
    work: '深度分析（7）服務於人際和諧（2），適合組織發展、教練、UX研究。行動力是待補課題。',
    social: '朋友覺得你神秘莫測，實則最在乎被接納。嘗試分享一個小秘密，打開連結之門。',
    quote: '最銳利的洞察，往往藏在最溫柔的關懷裡。',
    rarityNote: '7 外在、2 內在，外冷內熱型智者。',
  },
  '3-9': {
    love: '外在熱情表達（3），內在博愛理想（9），愛得轟轟烈烈卻怕落地。把宏大愛轉化為具體的日常關懷。',
    work: '創意傳播（3）服務於普世價值（9），適合社企、品牌公關、藝術策展、非營利行銷。執行落地是關鍵。',
    social: '朋友多、影響力大，是意見領袖潛力股。留意別只輸出觀點，也要接收他人真實聲音。',
    quote: '用最動人的語言，說最想改變的世界。',
    rarityNote: '3 與 9 火數相生，常見於影響力創作者。',
  },
  '9-3': {
    love: '外在博愛（9），內在渴望被看見（3），為眾人著想卻忘了自己也想被寵愛。學會向特定的人撒嬌。',
    work: '大愛願景（9）需要表達技巧（3）落地，適合募款、倡議、教育推廣、內容創業。商業思維需補強。',
    social: '群體焦點、精神領袖。偶爾卸下「救世主」包袱，單純做個快樂的創作者。',
    quote: '照亮他人前，先點亮自己的心燈。',
    rarityNote: '9 外在、3 內在，外向型理想實踐者。',
  },
  '4-6': {
    love: '外在務實（4），內在付出（6），用行動表達愛卻不說話。加上一句「我愛你」，行動力翻倍。',
    work: '系統執行（4）支撐服務品質（6），適合醫療管理、教育行政、社企營運。彈性與界線並重。',
    social: '朋友最靠譜的「管家」與「保母」。記得也要被照顧，雙向流動才平衡。',
    quote: '規劃是為了讓愛更順暢地流動，不是限制愛。',
    rarityNote: '4 與 6 土金相生，務實服務型極強組合。',
  },
  '6-4': {
    love: '外在溫柔照顧（6），內在謀劃未來（4），用愛包裝控制。誠實表達期待，比暗中安排更有力。',
    work: '服務精神（6）加系統思維（4），適合專案經理、營運長、家庭顧問。避免過度微觀管理。',
    social: '大家的貼心大姐/大哥，內心其實有精密盤算。偶爾展現「不完美」，更真實可愛。',
    quote: '最好的計畫，是為了讓關係更輕鬆，而非更緊繃。',
    rarityNote: '6 外在、4 內在，溫柔執行型領導者。',
  },
  '5-1': {
    love: '外在要自由（5），內在要主導（1），想逃卻又想掌控。明確約定「共同決策領域」與「獨立決定領域」。',
    work: '變化適應（5）配合開創力（1），適合連續創業、專案制顧問、新媒體。專注力需刻意訓練。',
    social: '朋友覺得你既好玩又有主見，難以捉摸。固定核心圈定期深聊，平衡廣度與深度。',
    quote: '真正的自由，是在選擇承諾的那一刻，依然擁有說不的權利。',
    rarityNote: '5 與 1 同屬陽數，自由創業家原型。',
  },
  '1-5': {
    love: '外在主導（1），內在渴望自由（5），對外強勢、對內怕被綁住。給伴侶空間，自己也獲得自由。',
    work: '開創願景（1）靠適應力（5）落地，適合初創團隊、創新專案、跨域整合。持久力是挑戰。',
    social: '領袖光環下藏著顆流浪的心。偶爾脫下領袖外衣，單純玩樂，更有感染力。',
    quote: '開路的人，也需要有人為他留一盞燈。',
    rarityNote: '1 外在、5 內在，外強內柔型開創者。',
  },

  // Master number pairs (display as 11/22/33 but reduced for logic)
  '11-2': {
    love: '外在靈感大師（11），內在協調者（2），極度敏感卻又想討好。建立情緒邊界，敏感才成天賦。',
    work: '直覺啟發（11）落地於人際協作（2），適合療癒、諮商、教練、團隊引導。現實執行需夥伴補強。',
    social: '朋友被你啟發，也擔心你太脆弱。找幾個能「接住你」的鐵桿夥伴。',
    quote: '敏感是天線，接地氣才能轉化為訊號。',
    rarityNote: '大師數 11 外在極罕見（<1%），常見於靈性/創作領域。',
  },
  '22-4': {
    love: '外在大建築師（22），內在建設者（4），宏大藍圖加精密執行，伴侶需共享願景且耐操。',
    work: '願景建構（22）加系統執行（4）= 極強落地創業者。適合大型工程、系統架構、社會企業。授權是破局鑰。',
    social: '朋友視你為定海神針。偶爾承認「我也累了」，連結更深。',
    quote: '偉大不是一步登天，是每一天都選擇把腳步邁向願景。',
    rarityNote: '大師數 22 外在極罕見（<1%），大型專案掌舵者。',
  },
  '33-6': {
    love: '外在大師導師（33），內在養育者（6），無條件給予卻易迷失自己。自我關愛是服務他人的前提。',
    work: '慈悲教導（33）落地於具體服務（6），適合教育改革、醫療創新、社會運動。界線感決定壽命。',
    social: '你是眾人的靈性錨點。記得找人能讓你卸下甲胄、單純做回自己。',
    quote: '先療癒自己，你的愛才能流得更遠、更久。',
    rarityNote: '大師數 33 外在極罕見（<0.5%），服務生命型領袖。',
  },
};

// Default fallback for pairs not explicitly defined
function getDefaultPairReading(outer: number, inner: number, outerOrig: number, innerOrig: number): PairReadingContent {
  const outerTitle = outerOrig === 11 ? '靈感大師' : outerOrig === 22 ? '大建築師' : outerOrig === 33 ? '大師導師' : `${outer}號特質`;
  const innerTitle = innerOrig === 11 ? '靈感大師' : innerOrig === 22 ? '大建築師' : innerOrig === 33 ? '大師導師' : `${inner}號特質`;

  return {
    love: `外在展現${outerTitle}，內在渴望${innerTitle}。這種內外差異在關係中既是張力也是互補。關鍵在於：看見差異、說出需求、共同創造雙贏模式。`,
    work: `外在${outerTitle}的行動力，內在${innerTitle}的驅動力。善用這雙引擎：以外在特質應對環境、以內在特質做決策指南針。找能互補你盲點的夥伴。`,
    social: `朋友看到你的${outerTitle}一面，少人懂你的${innerTitle}核心。主動分享內在真實面，會吸引真正懂你、支撐你的人。`,
    quote: `內外差異不是矛盾，是雙重生存智慧。`,
    rarityNote: undefined,
  };
}

function getPairReading(outerReduced: number, innerReduced: number, outerOrig: number, innerOrig: number): PairReadingContent {
  const key = `${outerReduced}-${innerReduced}`;
  const pair = PAIR_READINGS[key];
  if (pair) return pair;
  return getDefaultPairReading(outerReduced, innerReduced, outerOrig, innerOrig);
}

function buildSummary(outerLP: number, innerLP: number, levelLabel: string, pairReading: PairReadingContent): string {
  const outerTitle = outerLP === 11 ? '靈感大師' : outerLP === 22 ? '大建築師' : outerLP === 33 ? '大師導師' : `數字 ${outerLP}`;
  const innerTitle = innerLP === 11 ? '靈感大師' : innerLP === 22 ? '大建築師' : innerLP === 33 ? '大師導師' : `數字 ${innerLP}`;

  if (outerLP === innerLP) {
    return `你的陽曆生命路徑與陰曆生命路徑皆為 ${outerTitle}，內外高度一致（${levelLabel}）。這意味著你的社會面具與靈魂本質同頻共振，優勢明顯但盲點也可能被放大。關鍵課題：${pairReading.quote}`;
  }

  return `你的陽曆生命路徑是 ${outerTitle}（外在面向），陰曆生命路徑是 ${innerTitle}（內在面向），呈現${levelLabel}。外在你像 ${outerTitle}，內在你渴望 ${innerTitle}。這種內外差異賦予你雙重生存智慧：既能以「${outerTitle}」應對世界，又能以「${innerTitle}」守護初心。${pairReading.quote}`;
}

// ============================================================
// Validation helpers
// ============================================================

/**
 * Check that all 12 number reading keys are present.
 */
export function validateNumberReadings(): { ok: boolean; missing: ReadingNumber[] } {
  const required: ReadingNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
  const missing = required.filter(k => !NUMBER_READINGS[k]);
  return { ok: missing.length === 0, missing };
}

/**
 * Check that all 9 grid meaning keys are present.
 */
export function validateGridMeanings(): { ok: boolean; missing: number[] } {
  const required: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const missing = required.filter(k => !GRID_MEANINGS[k as keyof typeof GRID_MEANINGS]);
  return { ok: missing.length === 0, missing };
}

/**
 * Check that no required fields are empty for non-draft readings.
 */
export function validateReadingCompleteness(number: ReadingNumber): { ok: boolean; missingFields: string[] } {
  const reading = NUMBER_READINGS[number];
  if (!reading) return { ok: false, missingFields: ['reading not found'] };
  if (reading.draft) return { ok: true, missingFields: [] };

  const requiredFields: (keyof NumberReading)[] = [
    'keywords', 'outer', 'inner', 'innerLesson',
    'strengths', 'blindspots', 'love', 'work', 'social'
  ];

  const missing = requiredFields.filter(field => {
    const value = reading[field];
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'string') return value.trim() === '';
    return !value;
  });

  return { ok: missing.length === 0, missingFields: missing };
}

/**
 * Run all validation checks.
 */
export function runAllValidations(): void {
  console.log('=== Content Module Validation ===\n');

  // Number readings
  const numCheck = validateNumberReadings();
  console.log(`Number readings keys: ${numCheck.ok ? '✅ PASS' : '❌ FAIL'}`);
  if (!numCheck.ok) console.log(`  Missing: ${numCheck.missing.join(', ')}`);

  // Grid meanings
  const gridCheck = validateGridMeanings();
  console.log(`Grid meanings keys: ${gridCheck.ok ? '✅ PASS' : '❌ FAIL'}`);
  if (!gridCheck.ok) console.log(`  Missing: ${gridCheck.missing.join(', ')}`);

  // Completeness for non-draft readings
  const allNumbers: ReadingNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
  let allComplete = true;
  for (const n of allNumbers) {
    const check = validateReadingCompleteness(n);
    if (!check.ok) {
      console.log(`Number ${n} (${NUMBER_READINGS[n]?.title}): ❌ FAIL - Missing: ${check.missingFields.join(', ')}`);
      allComplete = false;
    } else if (!NUMBER_READINGS[n].draft) {
      console.log(`Number ${n} (${NUMBER_READINGS[n]?.title}): ✅ PASS`);
    } else {
      console.log(`Number ${n} (${NUMBER_READINGS[n]?.title}): ⏳ DRAFT`);
    }
  }

  const sampleSummary = buildContrastReading(3, 8, 34).summary;
  const summaryOk =
    sampleSummary.includes('數字 3') &&
    sampleSummary.includes('數字 8') &&
    sampleSummary.includes('既能以「數字 3」應對世界') &&
    sampleSummary.includes('又能以「數字 8」守護初心') &&
    !sampleSummary.includes('既能數字應對世界');
  console.log(`Contrast summary interpolation: ${summaryOk ? '✅ PASS' : '❌ FAIL'}`);
  if (!summaryOk) console.log(`  Summary: ${sampleSummary}`);

  const rarityHasLevelLabel = Object.values(PAIR_READINGS).some((pair) =>
    Boolean(pair.rarityNote && /(低反差|輕度反差|中度反差|高反差|中高反差|低中反差|中反差)/.test(pair.rarityNote))
  );
  console.log(`Rarity notes avoid contrast-level labels: ${rarityHasLevelLabel ? '❌ FAIL' : '✅ PASS'}`);

  const labelsOk =
    getContrastLevelLabelFromIndex(14) === '低反差' &&
    getContrastLevelLabelFromIndex(15) === '輕度反差' &&
    getContrastLevelLabelFromIndex(29) === '輕度反差' &&
    getContrastLevelLabelFromIndex(30) === '中度反差' &&
    getContrastLevelLabelFromIndex(39) === '中度反差' &&
    getContrastLevelLabelFromIndex(40) === '高反差';
  console.log(`Shared contrast thresholds: ${labelsOk ? '✅ PASS' : '❌ FAIL'}`);

  const personaNumbers: ReadingNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
  const personaOk = personaNumbers.every((n) => {
    const title = getPersonaArchetypeTitle(n);
    return Boolean(title) && !/數$/.test(title) && !title.includes('數字');
  }) && getPersonaArchetypeTitle(1) === '領袖者' && getPersonaArchetypeTitle(8) === '掌權者';
  console.log(`Persona archetype titles: ${personaOk ? '✅ PASS' : '❌ FAIL'}`);

  console.log(`\nOverall: ${numCheck.ok && gridCheck.ok && allComplete && summaryOk && !rarityHasLevelLabel && labelsOk && personaOk ? '✅ ALL CHECKS PASSED' : '❌ SOME CHECKS FAILED'}`);

  if (!numCheck.ok || !gridCheck.ok || !allComplete || !summaryOk || rarityHasLevelLabel || !labelsOk || !personaOk) {
    process.exit(1);
  }
}

// Run validations only when executed directly (e.g. tsx src/lib/readings.ts).
// Do NOT use require.main === module: this file is bundled for the browser.
const entryFile =
  typeof process !== 'undefined' && Array.isArray(process.argv) ? process.argv[1] ?? '' : '';
if (/[\\/]readings\.(ts|js|mjs|cjs)$/.test(entryFile)) {
  runAllValidations();
}