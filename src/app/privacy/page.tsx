import InfoPageLayout from '@/components/InfoPageLayout';
import { buildPageMetadata } from '@/lib/pageMetadata';

export const metadata = buildPageMetadata({
  title: '隱私權政策',
  description: '天命密碼隱私權政策 - 所有計算在本地端進行，不收集個人資料',
  path: '/privacy',
  generatedOgImage: true,
});

export default function PrivacyPage() {
  return (
    <InfoPageLayout title="隱私權政策" updated="2026 年 12 月">
      <section className="space-y-4">
        <p>
          歡迎使用「天命密碼」。我們非常重視你的隱私權。本政策說明我們如何處理資料，
          讓你能安心使用本服務。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">一、資料處理原則：完全本地端計算</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>免費命理計算（陽曆生日、出生時辰 → 農曆日期、生命路徑數字、九宮格、反差指數等）
              在你的瀏覽器本地端執行，不會為了免費結果而上傳生日。</li>
          <li>若你選擇單次付費解鎖深度報告，出生年月日與可選時辰會送到本站伺服器與 Stripe，
              僅用於重建已購買的報告與核對付款，不會拿去建立帳號。</li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">二、不收集的資料</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>無需註冊／登入，不蒐集姓名、電子郵件、電話、身分證字號等可識別個人身分的資訊。</li>
          <li>付款由 Stripe 處理。Stripe 可能依其隱私權政策處理付款所需資料（例如卡片資訊或電子信箱收據）。本站不儲存完整卡號。</li>
          <li>不販售、不出租你的個人資料。若啟用廣告像素，僅傳送標準轉換事件，不含你輸入的生日或命盤內容。</li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">三、網站分析</h2>
        <p className="text-champagne/70">
          本網站使用 <strong className="text-white">Vercel Web Analytics</strong> 統計匿名造訪資料（頁面瀏覽、裝置類型、地理區域概略）。
          Vercel Web Analytics <strong className="text-white">不使用 Cookie</strong>、<strong className="text-white">不蒐集個人識別資訊（PII）</strong>、
          亦<strong className="text-white">不追蹤個別使用者行為</strong>。分析資料僅供我們了解整體流量趨勢，不會關聯到你輸入的生日或命盤結果。
        </p>
        <p className="text-champagne/70">
          此外，本網站會記錄匿名使用事件（例如頁面瀏覽、完成測算、查看區塊、使用塔羅／流年、點擊分享），
          用來了解整體使用情況與廣告來源。這些事件只搭配瀏覽器產生的隨機工作階段代碼，
          <strong className="text-white">不收集姓名、電子郵件、電話或 IP 位址</strong>。
          若你完成測算，我們可能保存<strong className="text-white">出生年份</strong>並換算成年齡層（例如 25–34），
          不會保存完整生日，也不會用來識別你的身分。你仍無需註冊或登入。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">四、廣告像素</h2>
        <p className="text-champagne/70">
          若網站有設定廣告像素，瀏覽器可能載入 <strong className="text-white">X（Twitter）廣告像素</strong>與
          <strong className="text-white"> Meta（Facebook）像素</strong>，用來衡量廣告成效。
          這些像素可能記錄頁面瀏覽、查看測算結果、開始結帳與完成購買等標準事件。
          我們<strong className="text-white">不會把你輸入的生日或命盤內容</strong>傳給廣告平台。
          你可以使用瀏覽器的廣告封鎖或追蹤防護功能停用這些像素，不影響核心測算。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">五、瀏覽器本地儲存</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>本網站僅在瀏覽器 <code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">localStorage</code>
              中儲存：一組隨機產生的匿名訪客 ID、以及會員狀態旗標（是否為付費會員）。</li>
          <li>匿名分析會在 <code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">sessionStorage</code>
              保存隨機工作階段代碼、廣告來源參數（UTM），以及測算後的出生年份，方便同一趟造訪延續統計。</li>
          <li>若你開啟「記住我的生日」功能，生日資料（陽曆日期）將以純文字形式儲存於 <code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">localStorage</code>
              中，<strong className="text-white">僅用於下次造訪時自動填入表單</strong>，不會上傳至伺服器。</li>
          <li>你可隨時透過介面上的「忘記生日」按鈕、或瀏覽器「清除網站資料」移除上述資料，不影響後續使用。</li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">六、分享功能</h2>
        <p className="text-champagne/70">
          「複製文字」與「分享結果」按鈕由瀏覽器／作業系統原生 API 處理（<code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">navigator.clipboard</code>、
          <code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">navigator.share</code>）。
          本站不會收集、記錄或存取你分享的內容。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">七、託管服務商的技術日誌</h2>
        <p className="text-champagne/70">
          本網站部署於 Vercel。Vercel 為了安全性與營運需要，可能保留標準的技術存取日誌
          （IP 位址、瀏覽器型別、請求時間等），<strong className="text-white">不包含你輸入的生日資料</strong>。
          這些日誌由 Vercel 依其隱私權政策管理，非本站所控制。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">八、政策更新</h2>
        <p className="text-champagne/70">
          本政策若有修訂，將在此頁面公開最新版本，並更新上方「最後更新」日期。
          建議你定期查閱。重大變更時，我們會在網站顯著位置提示。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">九、相關連結</h2>
        <p className="text-champagne/70">
          請同時參閱<a href="/terms" className="underline hover:text-champagne transition-colors">《服務條款》</a>。
        </p>
      </section>
    </InfoPageLayout>
  );
}