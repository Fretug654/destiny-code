'use client';

import { useMemo } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import type { BirthData, DualChartResult } from '@/utils/destinyCalculator';
import { buildPremiumDepthReport } from '@/lib/premiumReport';
import { NUMBER_READINGS } from '@/lib/readings';
import { isReadingNumber } from '@/lib/resultSlug';
import { usePremiumCheckout } from '@/hooks/usePremiumCheckout';
import { usePaywallViewed } from '@/hooks/usePaywallViewed';
import { cn } from '@/lib/utils';

type CompactPaywallOfferProps = {
  result: DualChartResult & { birthData: BirthData };
};

function archetypeTitle(lifePathNumber: number, fallback: string): string {
  if (!isReadingNumber(lifePathNumber)) return fallback;
  return NUMBER_READINGS[lifePathNumber]?.title || fallback;
}

function contrastPercent(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return String(Math.round(value));
}

export default function CompactPaywallOffer({ result }: CompactPaywallOfferProps) {
  const report = useMemo(() => buildPremiumDepthReport(result), [result]);
  const { startCheckout, isLoading, error, displayPrice } = usePremiumCheckout(result.birthData);
  const offerRef = usePaywallViewed<HTMLElement>();
  const contrastLabel = contrastPercent(result.contrastIndex);
  const solarArchetype = archetypeTitle(result.solar.lifePathNumber, '外在性格');
  const lunarArchetype = archetypeTitle(result.lunar.lifePathNumber, '內在天命');
  const sampleSentence = report.love.body[2] || report.love.body[0] || report.summary;

  return (
    <section
      ref={offerRef}
      data-analytics-section="paywall"
      className="card-mystic p-5 md:p-6 space-y-4"
      aria-labelledby="compact-paywall-title"
    >
      <p className="inline-flex items-center gap-2 text-xs tracking-wide text-champagne">
        <Sparkles className="w-4 h-4" />
        免費結果只講到這裡
      </p>
      <h3 id="compact-paywall-title" className="text-xl md:text-2xl font-bold gradient-text leading-snug">
        你的反差是 {contrastLabel}%
      </h3>
      <p className="text-sm text-champagne/85 leading-relaxed">
        你的反差是 {contrastLabel}%。免費結果只講到這裡。深度報告會拆開外在「{solarArchetype}」與內在「{lunarArchetype}」在感情、事業、財運的差別，以及 2027 每個月的重點。一次買斷 {displayPrice}，免註冊。
      </p>
      <p className="text-sm text-champagne/80 leading-relaxed">
        免費版：雙曆反差、命格解讀，以及全年主題與每月一句提示。深度報告：感情、事業、財運各自的完整解析，以及 2027 每個月感情、事業、財運的做法。
      </p>
      <blockquote className="rounded-xl border border-champagne/20 bg-navy/40 p-4">
        <p className="text-xs text-champagne/70 mb-2 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          深度報告樣例句（依你的命盤產生）
        </p>
        <p className="text-sm text-white leading-relaxed">{sampleSentence}</p>
      </blockquote>
      <button
        type="button"
        onClick={() => {
          void startCheckout();
        }}
        disabled={isLoading}
        className={cn(
          'w-full min-h-12 rounded-xl font-semibold text-base transition-all flex items-center justify-center gap-2 px-3 text-center',
          isLoading
            ? 'bg-champagne/20 text-champagne/70 cursor-not-allowed'
            : 'bg-gradient-to-r from-champagne to-champagne-dark text-navy shadow-lg shadow-champagne/30 hover:from-champagne/90 hover:to-champagne-dark/90'
        )}
      >
        {isLoading ? '正在前往付款頁…' : `解鎖我的深度報告 · ${displayPrice}`}
      </button>
      {error && (
        <p className="text-sm text-center text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3 py-2">
          {error}
        </p>
      )}
    </section>
  );
}
