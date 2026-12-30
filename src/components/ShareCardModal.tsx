'use client';

import { useEffect, useState } from 'react';
import { X, Download, Share2, ImageDown, Check, AlertCircle } from 'lucide-react';
import { generateShareCard, ShareCardInput } from '@/lib/shareCardGenerator';
import { DualChartResult, BirthData } from '@/utils/destinyCalculator';
import BrandMark from '@/components/BrandMark';
import CharacterPortrait from '@/components/CharacterPortrait';
import { SITE_URL } from '@/lib/siteUrl';
import { SHOW_NEW_YEAR_BANNER } from '@/lib/siteConfig';
import { buildResultSlug, buildShareCaption, isReadingNumber } from '@/lib/resultSlug';
import { shareResult } from '@/lib/share';
import { trackShareClicked } from '@/lib/analytics';
import { SITE_BRAND } from '@/lib/brand';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  result: DualChartResult;
  birthData: BirthData;
}

export default function ShareCardModal({ open, onClose, result, birthData }: ShareCardModalProps) {
  const [card, setCard] = useState<{ dataUrl: string; blob: Blob; filename: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<'idle' | 'sharing' | 'downloaded' | 'error'>('idle');

  // Generate card when modal opens
  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    // Use an async IIFE to avoid synchronous setState in effect body
    (async () => {
      setLoading(true);
      setError(null);
      setCard(null);
      setShareStatus('idle');

      try {
        const input: ShareCardInput = { result, birthData };
        const generatedCard = await generateShareCard(input);
        if (!cancelled) {
          setCard(generatedCard);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '生成分享圖卡失敗');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      // Reset state when modal closes
      setCard(null);
      setError(null);
      setShareStatus('idle');
      setLoading(false);
    };
  }, [open, result, birthData]);

  if (!open) return null;

  const handleClose = () => {
    onClose();
  };

  const handleDownload = () => {
    if (!card) return;
    const link = document.createElement('a');
    link.href = card.dataUrl;
    link.download = card.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    trackShareClicked('share_card_download');
  };

  const handleShare = async () => {
    if (!card) return;
    setShareStatus('sharing');
    try {
      const solar = result.solar.lifePathNumber;
      const lunar = result.lunar.lifePathNumber;
      const gap = result.contrastIndex;
      const slug = isReadingNumber(solar) && isReadingNumber(lunar)
        ? buildResultSlug(solar, lunar, gap)
        : `${solar}-${lunar}-${gap}`;
      const url = `${SITE_URL}/r/${slug}`;
      const text = isReadingNumber(solar) && isReadingNumber(lunar)
        ? buildShareCaption(
            solar,
            lunar,
            gap,
            SHOW_NEW_YEAR_BANNER ? '跨年雙曆解碼 · 看看 2027 哪個你會走出來' : undefined
          )
        : result.contrastReading.quote;

      const outcome = await shareResult({ url, text, blob: card.blob });
      trackShareClicked('share_card');
      if (outcome === 'preview') {
        setShareStatus('downloaded');
      } else if (outcome === 'cancelled') {
        setShareStatus('idle');
      } else {
        setShareStatus('idle');
      }
    } catch {
      setShareStatus('error');
      setTimeout(() => setShareStatus('idle'), 3000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleClose}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm animate-fade-in"
        aria-hidden="true"
      />

      {/* Modal Content */}
      <div
        className="relative w-full max-w-md animate-slide-up bg-navy/95 border border-champagne/30 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-champagne/20">
          <h2 id="share-modal-title" className="text-lg font-semibold text-champagne flex items-center gap-2">
            <BrandMark size={28} />
            <span className="flex flex-col items-start leading-tight">
              <span className="flex items-center gap-1.5">
                <ImageDown className="w-4 h-4" />
                專屬雙曆分享圖卡
              </span>
              <span className="text-[10px] font-normal text-champagne/75">鐵畫狂墨 · 江湖命格角色</span>
            </span>
          </h2>
          <button
            onClick={handleClose}
            className="inline-flex items-center justify-center min-h-11 min-w-11 p-2 rounded-lg bg-navy/50 text-champagne/75 hover:text-champagne hover:bg-champagne/10 transition-colors"
            aria-label="關閉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview / Loading / Error */}
        <div className="p-6 space-y-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-10 h-10 border-3 border-champagne/30 border-t-champagne rounded-full animate-spin" />
              <p className="mt-4 text-champagne/75 text-sm">正在生成你的專屬分享圖卡…</p>
            </div>
          )}

          {error && !loading && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertCircle className="w-10 h-10 text-red-400 mb-3" />
              <p className="text-red-400 text-sm mb-2">{error}</p>
              <button
                onClick={() => {
                  setError(null);
                  setLoading(true);
                }}
                className="px-4 py-2 rounded-lg bg-champagne/10 text-champagne border border-champagne/30 hover:bg-champagne/20 text-sm font-medium transition-colors"
              >
                重試
              </button>
            </div>
          )}

          {card && !loading && !error && (
            <>
              <div className="flex justify-center gap-6 pb-2">
                <CharacterPortrait lifePathNumber={result.solar.lifePathNumber} variant="solar" size="sm" />
                <CharacterPortrait lifePathNumber={result.lunar.lifePathNumber} variant="lunar" size="sm" />
              </div>
              {/* Preview Image */}
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.dataUrl}
                  alt={`${SITE_BRAND}分享圖卡`}
                  className="w-full max-w-[280px] mx-auto rounded-xl border border-champagne/30 shadow-2xl"
                />
                {/* Subtle hint for mobile users */}
                <p className="text-center text-xs text-champagne/75 mt-2">
                  長按圖片即可儲存
                </p>
                <p className="text-center text-xs text-champagne/75">
                  僅供娛樂與自我探索參考
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleDownload}
                  disabled={shareStatus === 'sharing'}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-champagne/10 text-champagne border border-champagne/30 hover:bg-champagne/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                >
                  <Download className="w-4 h-4" />
                  下載結果圖
                </button>
                <button
                  onClick={handleShare}
                  disabled={shareStatus === 'sharing'}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-500 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium text-sm shadow-lg shadow-purple-500/30"
                >
                  <Share2 className="w-4 h-4" />
                  {shareStatus === 'sharing' ? '分享中…' : '分享我的結果'}
                </button>
              </div>

              {/* Share Status Message */}
              {shareStatus === 'downloaded' && (
                <p className="text-center text-sm text-emerald-400 flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" />
                  已下載圖片，可直接上傳到 IG / Threads / LINE 分享
                </p>
              )}
              {shareStatus === 'error' && (
                <p className="text-center text-sm text-red-400 flex items-center justify-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  分享失敗，請改用下載圖片
                </p>
              )}

              {/* Mobile hint */}
              <p className="text-center text-xs text-champagne/75 pt-2">
                長按圖片即可儲存
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}