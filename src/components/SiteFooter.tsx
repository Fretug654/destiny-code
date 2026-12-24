import Link from 'next/link';
import BrandMark from '@/components/BrandMark';

function getFeedbackUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_FEEDBACK_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export default function SiteFooter() {
  const feedbackUrl = getFeedbackUrl();

  return (
    <footer className="relative z-10 px-4 py-8 border-t border-champagne/10 w-full max-w-full">
      <div className="max-w-6xl mx-auto text-center space-y-3 min-w-0">
        <div className="flex justify-center">
          <BrandMark size={36} className="opacity-90" />
        </div>
        <p className="text-sm text-champagne/75">
          天命密碼 · 鐵畫狂墨 · 雙曆命理解碼 · 發現真實的你
        </p>
        <p className="text-xs text-champagne/75">
          僅供娛樂與自我探索參考，不構成專業命理諮詢 · 計算引擎基於 lunar-javascript（MIT）
        </p>
        <div className="flex items-center justify-center gap-2 sm:gap-4 text-xs text-champagne/75 flex-wrap">
          <span className="inline-flex items-center min-h-11">© 2025 天命密碼</span>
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
          {feedbackUrl && (
            <>
              <span aria-hidden="true">·</span>
              <a
                href={feedbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center min-h-11 min-w-11 px-2 hover:text-champagne transition-colors"
              >
                意見回饋
              </a>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
