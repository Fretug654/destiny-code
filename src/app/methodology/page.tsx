import InfoPageLayout from '@/components/InfoPageLayout';
import Link from 'next/link';
import { buildPageMetadata } from '@/lib/pageMetadata';

export const metadata = buildPageMetadata({
  title: '計算方式',
  description: '天命密碼・雙曆反差計算方式說明 - 雙曆命理、生命路徑數、九宮格、反差指數詳細說明',
  path: '/methodology',
  generatedOgImage: true,
});

export default function MethodologyPage() {
  return (
    <InfoPageLayout title="計算方式">
      <section className="space-y-6">
        <p className="text-champagne/70 leading-relaxed">
          本頁詳細說明「天命密碼・雙曆反差」的計算邏輯與資料來源。所有計算皆在你的瀏覽器本地端執行，
          不上傳任何資料至伺服器。結果僅供娛樂與自我探索參考，
          <Link href="/" className="underline hover:text-champagne transition-colors">開始測算</Link>。
        </p>

        {/* Section 1 */}
        <section className="space-y-3 border-l-2 border-champagne/30 pl-4">
          <h2 className="text-xl font-semibold text-champagne">一、雙曆：陽曆與農曆</h2>
          <ul className="list-disc list-inside space-y-2 text-champagne/70">
            <li>使用開源庫 <code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">lunar-javascript</code>
                將陽曆（公曆）生日轉換為農曆（陰曆）日期，包含閏月判斷。</li>
            <li><strong>陽曆命盤</strong>代表「外在性格」—— 社會面具、他人眼中的你、外在行為模式。</li>
            <li><strong>農曆命盤</strong>代表「內在天命」—— 靈魂本質、潛意識渴望、內在核心課題。</li>
            <li>可選輸入出生時辰（0–23 時）。<strong>子時（23:00–23:59，即 23 時）依傳統曆法規則算作次日</strong>，
                進行農曆轉換時會自動往後推一天。</li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-3 border-l-2 border-champagne/30 pl-4">
          <h2 className="text-xl font-semibold text-champagne">二、生命路徑數</h2>
          <h3 className="text-lg font-medium text-champagne/90">計算規則</h3>
          <ul className="list-disc list-inside space-y-2 text-champagne/70">
            <li>將生日的年、月、日各位數字相加，持續相加直到得到個位數（1–9）。</li>
            <li><strong>大師數 11、22、33 保持不變</strong>，不再化簡（例如 29 → 2+9=11，停在 11）。</li>
            <li>範例：1990-05-15 → 1+9+9+0+0+5+1+5 = 30 → 3+0 = <strong>3</strong>。</li>
          </ul>

          <h3 className="text-lg font-medium text-champagne/90 mt-4">天賦數</h3>
          <p className="text-champagne/70">
            將年、月、日<strong>分別</strong>化簡為個位數（或大師數），得到三個天賦數字：
            年柱、月柱、日柱，代表不同生命階段的核心能量。
          </p>

          <h3 className="text-lg font-medium text-champagne/90 mt-4">12 種生命路徑數對照表</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-champagne/80 border border-champagne/20 rounded-lg">
              <thead>
                <tr className="bg-champagne/10 text-navy font-semibold">
                  <th className="p-3 text-left">數字</th>
                  <th className="p-3 text-left">稱號</th>
                  <th className="p-3 text-left">核心特質</th>
                  <th className="p-3 text-left">陰影面向</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-champagne/10"><td className="p-3 font-mono">1</td><td className="p-3">領袖數</td><td className="p-3">獨立、開創、自信、領導力強</td><td className="p-3">固執、孤獨、專制</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3 font-mono">2</td><td className="p-3">協調者</td><td className="p-3">敏銳、合作、直覺、外交手腕佳</td><td className="p-3">優柔寡斷、過度敏感、依賴</td></tr>
                <tr className="border-t border-champagne/10"><td className="p-3 font-mono">3</td><td className="p-3">表達者</td><td className="p-3">創意、樂觀、社交、藝術天賦</td><td className="p-3">膚淺、分心、情緒化</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3 font-mono">4</td><td className="p-3">建設者</td><td className="p-3">務實、穩重、自律、執行力強</td><td className="p-3">固執、缺乏彈性、焦慮</td></tr>
                <tr className="border-t border-champagne/10"><td className="p-3 font-mono">5</td><td className="p-3">自由者</td><td className="p-3">多變、冒險、適應力強、魅力</td><td className="p-3">不安定、逃避責任、放縱</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3 font-mono">6</td><td className="p-3">養育者</td><td className="p-3">負責、關懷、和諧、服務精神</td><td className="p-3">犧牲自我、控制慾、擔憂</td></tr>
                <tr className="border-t border-champagne/10"><td className="p-3 font-mono">7</td><td className="p-3">求真者</td><td className="p-3">智慧、分析、靈性、獨立思考</td><td className="p-3">孤僻、懷疑、過度分析</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3 font-mono">8</td><td className="p-3">掌權者</td><td className="p-3">權威、豐碩、商業頭腦、實幹</td><td className="p-3">物質主義、控制、工作狂</td></tr>
                <tr className="border-t border-champagne/10"><td className="p-3 font-mono">9</td><td className="p-3">人道者</td><td className="p-3">博愛、包容、理想主義、服務大眾</td><td className="p-3">情緒化、逃避現實、自我犧牲</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3 font-mono">11</td><td className="p-3">靈感大師</td><td className="p-3">高度直覺、靈性覺醒、啟發他人</td><td className="p-3">焦慮、極端、壓力過大</td></tr>
                <tr className="border-t border-champagne/10"><td className="p-3 font-mono">22</td><td className="p-3">大建築師</td><td className="p-3">宏大願景、實踐夢想、改變世界</td><td className="p-3">壓力巨大、完美主義、崩潰邊緣</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3 font-mono">33</td><td className="p-3">大師導師</td><td className="p-3">無條件的愛、治癒、提升集體意識</td><td className="p-3">自我犧牲過度、精疲力竭、救世主情結</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-3 border-l-2 border-champagne/30 pl-4">
          <h2 className="text-xl font-semibold text-champagne">三、九宮格</h2>
          <ul className="list-disc list-inside space-y-2 text-champagne/70">
            <li>將生日的年、月、日拆解為個位數字。月、日<strong>補齊兩位數</strong>（如 5 → 05）。</li>
            <li>統計 1–9 各數字出現次數（0 不計入）。</li>
            <li>依固定洛書九宮格位置排列：</li>
          </ul>
          <div className="bg-navy-light/50 border border-champagne/20 rounded-lg p-4 font-mono text-sm text-champagne/90 overflow-x-auto">
            <pre>{`┌─────┬─────┬─────┐
│  4  │  9  │  2  │  ← 謀略  │ 理想  │ 合作
├─────┼─────┼─────┤
│  3  │  5  │  7  │  ← 表達  │ 核心  │ 智慧
├─────┼─────┼─────┤
│  8  │  1  │  6  │  ← 權威  │ 開創  │ 責任
└─────┴─────┴─────┘`}</pre>
          </div>
          <ul className="list-disc list-inside space-y-2 text-champagne/70">
            <li>每格顯示該數字出現次數；出現次數越多，代表該面向能量越強。</li>
            <li>九宮格連線數（出現 &gt;0 的格數）：≥7 暢通、≥5 良好、&lt;5 待開發。</li>
            <li>陽曆九宮格偏向外在表現特質，陰曆九宮格偏向內在傾向。</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3 border-l-2 border-champagne/30 pl-4">
          <h2 className="text-xl font-semibold text-champagne">四、反差指數與四個等級</h2>

          <h3 className="text-lg font-medium text-champagne/90">計算邏輯</h3>
          <ul className="list-disc list-inside space-y-2 text-champagne/70">
            <li>先將大師數化簡為本位數：<code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">reduceMaster(11)=2, 22=4, 33=6</code>。</li>
            <li>四項差異加權加總：
              <ul className="list-disc list-inside mt-1 ml-4 space-y-1">
                <li>生命路徑數差異 × 40%</li>
                <li>三個天賦數差異 × 10% 各（共 30%）</li>
                <li>九宮格連線數差異 × 20%</li>
                <li>流年數差異 × 10%（以<strong>出生年</strong>為基準年，使反差指數不隨年份變動）</li>
              </ul>
            </li>
            <li>公式：<code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">min(100, round(總差異 × 100 / 9))</code>，結果為 0–100%。</li>
          </ul>

          <h3 className="text-lg font-medium text-champagne/90 mt-4">四個等級（固定閾值）</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-champagne/80 border border-champagne/20 rounded-lg">
              <thead>
                <tr className="bg-champagne/10 text-navy font-semibold">
                  <th className="p-3 text-left">區間</th>
                  <th className="p-3 text-left">等級</th>
                  <th className="p-3 text-left">標籤</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-champagne/10"><td className="p-3">0–14%</td><td className="p-3">low</td><td className="p-3">低反差 ✨</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3">15–29%</td><td className="p-3">mild</td><td className="p-3">輕度反差 ⚖️</td></tr>
                <tr className="border-t border-champagne/10"><td className="p-3">30–39%</td><td className="p-3">medium</td><td className="p-3">中度反差 ☯️</td></tr>
                <tr className="bg-navy-light/50 border-t border-champagne/10"><td className="p-3">40%+</td><td className="p-3">high</td><td className="p-3">高反差 🌗</td></tr>
              </tbody>
            </table>
          </div>

          <p className="text-champagne/70 mt-3">
            結果為<strong>確定性計算</strong>（相同輸入必得相同輸出），全程在瀏覽器本地端執行，
            僅供自我探索與娛樂參考，不構成任何專業建議。
            <Link href="/" className="underline hover:text-champagne transition-colors ml-2">開始測算</Link>
          </p>
        </section>

        <section className="space-y-3 border-l-2 border-champagne/30 pl-4">
          <h2 className="text-xl font-semibold text-champagne">每日塔羅與個人流年</h2>
          <ul className="list-disc list-inside space-y-2 text-champagne/70">
            <li>
              <strong>每日塔羅</strong>由你的生日與當天日期決定，同一天、同一個生日會抽到相同的牌；
              計算在你的瀏覽器本地端完成。
            </li>
            <li>
              <strong>個人流年</strong>與每月數字，由生日的月、日加上所選年份，以數字化約（加總至個位數）方式計算；
              星等與提醒同樣依此規則產生。
            </li>
            <li>兩者皆僅供娛樂與自我反思，不構成任何專業建議。</li>
          </ul>
        </section>
      </section>
    </InfoPageLayout>
  );
}