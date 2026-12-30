'use client';

import { useMemo, useState } from 'react';
import { Download, Share2, Check, AlertCircle } from 'lucide-react';
import { DualChartResult } from '@/utils/destinyCalculator';
import { generateShareCard } from '@/lib/shareCardGenerator';
import { SITE_URL } from '@/lib/siteUrl';
import { SHOW_NEW_YEAR_BANNER } from '@/lib/siteConfig';
import {
  buildResultSlug,
  buildShareCaption,
  isReadingNumber,
} from '@/lib/resultSlug';
import { copyText, shareResult, threadsShareUrl, xShareUrl } from '@/lib/share';
import { trackShareClicked } from '@/lib/analytics';
import { SITE_BRAND } from '@/lib/brand';

interface ResultShareBarProps {
  result: DualChartResult;
}

export default function ResultShareBar({ result }: ResultShareBarProps) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const solar = result.solar.lifePathNumber;
  const lunar = result.lunar.lifePathNumber;
  const gap = result.contrastIndex;

  const shareMeta = useMemo(() => {
    if (!isReadingNumber(solar) || !isReadingNumber(lunar)) return null;
    const slug = buildResultSlug(solar, lunar, gap);
    const url = `${SITE_URL}/r/${slug}`;
    const caption = buildShareCaption(
      solar,
      lunar,
      gap,
      SHOW_NEW_YEAR_BANNER ? '跨年雙曆解碼 · 看看 2027 哪個你會走出來' : undefined
    );
    return { slug, url, caption };
  }, [solar, lunar, gap]);

  const ensureCard = async () => {
    return generateShareCard({ result });
  };

  const handleShare = async () => {
    if (!shareMeta) return;
    setBusy(true);
    setStatus(null);
    try {
      const card = await ensureCard();
      const outcome = await shareResult({
        url: shareMeta.url,
        text: shareMeta.caption,
        blob: card.blob,
      });
      trackShareClicked('result_bar');
      if (outcome === 'preview') {
        setPreviewUrl(card.dataUrl);
        setStatus('長按圖片即可儲存');
      } else if (outcome === 'copied') {
        setStatus('已複製分享文字與連結');
      } else if (outcome === 'shared') {
        setStatus('已開啟分享');
      }
    } catch {
      setStatus('分享失敗，請改用下載結果圖');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const card = await ensureCard();
      const link = document.createElement('a');
      link.href = card.dataUrl;
      link.download = card.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      trackShareClicked('download');
      setPreviewUrl(card.dataUrl);
      setStatus('已下載結果圖');
    } catch {
      setStatus('下載失敗，請稍後再試');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareMeta) return;
    const ok = await copyText(`${shareMeta.caption}\n${shareMeta.url}`);
    trackShareClicked('copy_link');
    setStatus(ok ? '已複製分享文字與連結' : '複製失敗，請手動複製');
  };

  if (!shareMeta) return null;

  return (
    <div className="p-4 rounded-xl bg-navy/50 border border-champagne/20 space-y-3 w-full max-w-full min-w-0">
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleShare}
          disabled={busy}
          className="min-h-11 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-500 hover:to-purple-600 disabled:opacity-50 transition-all font-medium flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          分享我的結果
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={busy}
          className="min-h-11 py-3 px-4 rounded-xl bg-gradient-to-r from-champagne to-champagne-dark text-navy hover:from-champagne/90 hover:to-champagne-dark/90 disabled:opacity-50 transition-all font-medium flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" />
          下載結果圖
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <a
          href={threadsShareUrl(shareMeta.caption, shareMeta.url)}
          onClick={() => trackShareClicked('threads')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-champagne/30 text-champagne hover:bg-champagne/10 text-sm font-medium"
        >
          Threads
        </a>
        <a
          href={xShareUrl(shareMeta.caption, shareMeta.url)}
          onClick={() => trackShareClicked('x')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-champagne/30 text-champagne hover:bg-champagne/10 text-sm font-medium"
        >
          X
        </a>
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-champagne/30 text-champagne hover:bg-champagne/10 text-sm font-medium"
        >
          複製連結
        </button>
      </div>

      {previewUrl && (
        <div className="pt-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={`${SITE_BRAND}結果圖`}
            className="w-full max-w-[280px] mx-auto rounded-xl border border-champagne/30"
          />
          <p className="text-center text-sm text-champagne/80 mt-2">長按圖片即可儲存</p>
        </div>
      )}

      {status && (
        <p className="text-center text-sm text-champagne/85 flex items-center justify-center gap-1.5">
          {status.includes('失敗') ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          {status}
        </p>
      )}

      <p className="text-center text-xs text-champagne/80">僅供娛樂與自我探索參考</p>
    </div>
  );
}
