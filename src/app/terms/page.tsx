import FeedbackLink from '@/components/FeedbackLink';
import InfoPageLayout from '@/components/InfoPageLayout';
import { getFeedbackTarget } from '@/lib/feedbackUrl';
import { buildPageMetadata } from '@/lib/pageMetadata';

export const metadata = buildPageMetadata({
  title: '服務條款',
  description: '天命密碼服務條款 - 僅供娛樂與自我探索參考',
  path: '/terms',
  generatedOgImage: true,
});

export default function TermsPage() {
  const feedbackTarget = getFeedbackTarget();

  return (
    <InfoPageLayout title="服務條款" updated="2026 年 12 月">
      <section className="space-y-4">
        <p>
          歡迎使用「天命密碼」（以下簡稱「本服務」）。請詳閱本條款，使用本服務即視為同意以下內容。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">一、服務內容</h2>
        <p className="text-champagne/70">
          本服務提供雙曆（陽曆／農曆）命理解碼工具，包含：生命路徑數字、天賦數字、九宮格、反差指數、
          流年運勢等命理計算與視覺化呈現。核心計算功能免費開放。你也可以選擇單次付費解鎖深度報告
          （感情、事業、財運與 2027 逐月流年），免訂閱、免註冊登入。實際扣款金額以結帳頁與 Stripe 價格為準。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">二、僅供娛樂與自我探索</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>本服務產出的所有內容<strong className="text-white">僅供娛樂與自我探索參考</strong>，
              <strong className="text-white">不構成醫療、心理、法律、財務或任何專業建議</strong>。</li>
          <li>請勿將本服務結果作為重大人生決策（如就醫、投資、法律行為、婚姻、職業選擇等）的唯一依據。</li>
          <li>命理非科學實證體系，結果因人而異，請保持理性判斷。</li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">三、使用規範</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>你同意不將本服務用於任何非法、有害、侵害他人權益或違反公序良俗之用途。</li>
          <li>不得嘗試逆向工程、破解、干擾或過度負載本服務的技術架構。</li>
          <li>不得大量自動化抓取、爬蟲或批量查詢 API（本服務多為前端計算，無公開 API）。</li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">四、智慧財產權</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>本服務的程式碼、設計、介面、品牌標識（含「天命密碼」名稱與 Logo）均屬開發者所有，
              受著作權法與相關智慧財產權法保護。</li>
          <li>你輸入生日後產生的專屬命盤結果、分享卡圖片、文字內容，歸你個人所有，
              你可自由截圖、複製、分享至社群媒體或列印保存。</li>
          <li>未經書面授權，不得複製、散布、修改或衍生本服務的核心程式碼與設計系統。</li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">五、免責聲明</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>本服務依「現況」提供，不保證永久可用、不中斷、無錯誤或結果準確無誤。</li>
          <li>開發者不對因使用或無法使用本服務所生之任何直接、間接、附帶、衍生性損害負責。</li>
          <li>計算引擎基於 <code className="bg-navy-light px-1.5 py-0.5 rounded text-xs font-mono">lunar-javascript</code>
              開源庫，若上游庫有錯誤導致計算偏差，開發者不負擔責任。</li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">開源授權與作品聲明</h2>
        <ul className="list-disc list-inside space-y-2 text-champagne/70">
          <li>
            農曆換算使用開源庫 <strong className="text-white">lunar-javascript</strong>
            （作者 6tail，版本 1.7.8，MIT License）。
            專案位置：
            <a
              href="https://github.com/6tail/lunar-javascript"
              className="underline hover:text-champagne transition-colors"
              rel="noopener noreferrer"
              target="_blank"
            >
              github.com/6tail/lunar-javascript
            </a>
            。依 MIT 授權使用，著作權聲明與許可條文見該專案 LICENSE。
          </li>
          <li>
            十二幅「鐵畫狂墨」江湖命格角色人像為本站原創視覺作品，用於對應生命路徑數 1–9、11、22、33。
            人像僅作為結果呈現與分享圖卡素材，不代表任何官方認證或專業鑑定。
          </li>
          <li>
            結果預覽圖使用 Noto Sans TC 子集字型（SIL Open Font License 1.1）。
          </li>
        </ul>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">六、服務變更與退款</h2>
        <p className="text-champagne/70">
          開發者保留隨時修改、暫停或終止服務（含免費與付費功能）的權利。
          付費深度報告為單次購買，不會自動續訂或在你不知情的情況下扣款。
          付款完成後，你會取得可收藏的收據連結，用來再次開啟同一份報告。
        </p>
        <p className="text-champagne/70">
          本服務之深度報告屬免註冊、單次購買且即時交付之數位內容，成功解鎖後原則上不提供退款；若因重複扣款或系統技術異常導致未能正常解鎖，經核實後我們將提供全額退款。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">七、條款更新</h2>
        <p className="text-champagne/70">
          本條款若有修訂，將在此頁面公開最新版本，並更新上方「最後更新」日期。
          重大變更將於網站顯著位置公告。持續使用即視為接受修訂後條款。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">八、相關連結</h2>
        <p className="text-champagne/70">
          請同時參閱<a href="/privacy" className="underline hover:text-champagne transition-colors">《隱私權政策》</a>。
        </p>

        <h2 className="text-xl font-semibold text-champagne mt-6 mb-3">九、聯絡我們</h2>
        {feedbackTarget ? (
          <p className="text-champagne/70">
            若對本條款、付款或深度報告有任何疑問，歡迎透過
            <FeedbackLink
              target={feedbackTarget}
              placement="terms"
              className="underline hover:text-champagne transition-colors mx-1"
            />
            與我們聯繫。
          </p>
        ) : (
          <p className="text-champagne/70">
            若對本條款、付款或深度報告有任何疑問，請先保留你的付款收據連結。本頁目前尚未列出公開聯絡方式，更新後會顯示在這裡。
          </p>
        )}
      </section>
    </InfoPageLayout>
  );
}