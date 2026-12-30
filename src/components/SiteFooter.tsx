import Link from 'next/link';
import BrandMark from '@/components/BrandMark';
import FeedbackLink from '@/components/FeedbackLink';
import { getFeedbackTarget } from '@/lib/feedbackUrl';
import { SITE_BRAND } from '@/lib/brand';

export default function SiteFooter() {
  const feedbackTarget = getFeedbackTarget();

  return (
    <footer className="relative z-10 px-4 py-8 border-t border-champagne/10 w-full max-w-full">
      <div className="max-w-6xl mx-auto text-center space-y-3 min-w-0">
        <div className="flex justify-center">
          <BrandMark size={36} className="opacity-90" title={SITE_BRAND} />
        </div>
        <p className="text-sm text-champagne/75">
          {SITE_BRAND} · 鐵畫狂墨 · 發現真實的你
        </p>
        <p className="text-xs text-champagne/75">
          僅供娛樂與自我探索參考，不構成專業命理諮詢 · 計算引擎基於 lunar-javascript（MIT）
        </p>
        <div className="flex items-center justify-center gap-2 sm:gap-4 text-xs text-champagne/75 flex-wrap">
          <span className="inline-flex items-center min-h-11">© 2025 {SITE_BRAND}</span>
          <span aria-hidden="true">·</span>
          <Link href="/methodology" className="inline-flex items-center justify-center min-h-11 min-w-11 px-2 hover:text-champagne transition-colors">
            計算方式
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/privacy" className="inline-flex items-center justify-center min-h-11 min-w-11 px-2 hover:text-champagne transition-colors">
            隱私權政策
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/terms" className="inline-flex items-center justify-center min-h-11 min-w-11 px-2 hover:text-champagne transition-colors">
            服務條款
          </Link>
          {feedbackTarget && (
            <>
              <span aria-hidden="true">·</span>
              <FeedbackLink
                target={feedbackTarget}
                placement="footer"
                className="inline-flex items-center justify-center min-h-11 min-w-11 px-2 hover:text-champagne transition-colors"
              />
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
