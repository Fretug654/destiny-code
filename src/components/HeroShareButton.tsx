'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { SITE_URL } from '@/lib/siteUrl';
import { SHOW_NEW_YEAR_BANNER } from '@/lib/siteConfig';
import { copyText, shareResult } from '@/lib/share';
import { trackShareClicked } from '@/lib/analytics';
import { SITE_BRAND } from '@/lib/brand';

export default function HeroShareButton() {
  const [hint, setHint] = useState<string | null>(null);

  const handleShare = async () => {
    const text = SHOW_NEW_YEAR_BANNER
      ? `${SITE_BRAND}。跨年雙曆解碼 · 看看 2027 哪個你會走出來`
      : `${SITE_BRAND}。輸入陽曆生日，30 秒看見你的內外反差百分比。`;
    const outcome = await shareResult({ url: SITE_URL, text });
    trackShareClicked('hero');
    if (outcome === 'copied') {
      setHint('已複製網站連結');
      setTimeout(() => setHint(null), 2000);
    } else if (outcome === 'preview') {
      const ok = await copyText(`${text}\n${SITE_URL}`);
      setHint(ok ? '已複製網站連結' : '請手動複製網址');
      setTimeout(() => setHint(null), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full border border-champagne/30 text-sm text-champagne/85 hover:text-champagne hover:bg-champagne/10 transition-colors"
      >
        <Share2 className="w-4 h-4" />
        分享{SITE_BRAND}
      </button>
      {hint && <p className="text-xs text-champagne/80">{hint}</p>}
    </div>
  );
}
