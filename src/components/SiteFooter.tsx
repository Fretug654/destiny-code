import Link from 'next/link';
import BrandMark from '@/components/BrandMark';

export default function SiteFooter() {
  return (
    <footer className="relative z-10 px-4 py-8 border-t border-champagne/10">
      <div className="max-w-6xl mx-auto text-center space-y-3">
        <div className="flex justify-center">
          <BrandMark size={36} className="opacity-90" />
        </div>
        <p className="text-sm text-champagne/40">
          天命密碼 · 鐵畫狂墨 · 雙曆命理解碼 · 發現真實的你
        </p>
        <p className="text-xs text-champagne/30">
          僅供娛樂與自我探索參考，不構成專業命理諮詢 · 計算引擎基於 lunar-javascript
        </p>
        <div className="flex items-center justify-center gap-4 text-xs text-champagne/30 flex-wrap">
          <span>© 2025 天命密碼</span>
          <span>·</span>
          <Link href="/methodology" className="hover:text-champagne transition-colors">
            計算方式
          </Link>
          <span>·</span>
          <Link href="/privacy" className="hover:text-champagne transition-colors">
            隱私權政策
          </Link>
          <span>·</span>
          <Link href="/terms" className="hover:text-champagne transition-colors">
            服務條款
          </Link>
        </div>
      </div>
    </footer>
  );
}