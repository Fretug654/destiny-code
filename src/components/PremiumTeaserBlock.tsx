'use client';

import { useEffect, useMemo, useState } from 'react';
import { Briefcase, Calendar, Heart, Lock, Sparkles, Wallet } from 'lucide-react';
import type { DualChartResult, BirthData } from '@/utils/destinyCalculator';
import { buildPremiumDepthReport } from '@/lib/premiumReport';
import { PREMIUM_PRICE_DISPLAY, parsePremiumPriceDisplay } from '@/lib/premiumPrice';
import { trackCheckoutStarted, trackPaywallViewed } from '@/lib/analytics';
import { trackInitiateCheckout } from '@/lib/adPixels';
import { cn } from '@/lib/utils';

const PREMIUM_PLAN_ID = 'premium_depth';

type PremiumTeaserBlockProps = {
  result: DualChartResult & { birthData: BirthData };
};

const SECTION_META = [
  { key: 'love', icon: Heart, accent: 'from-pink-500 to-rose-500' },
  { key: 'career', icon: Briefcase, accent: 'from-sky-500 to-indigo-500' },
  { key: 'wealth', icon: Wallet, accent: 'from-amber-500 to-yellow-500' },
  { key: 'yearly2027', icon: Calendar, accent: 'from-purple-500 to-fuchsia-500' },
] as const;

export default function PremiumTeaserBlock({ result }: PremiumTeaserBlockProps) {
  const report = useMemo(() => buildPremiumDepthReport(result), [result]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const price = useMemo(() => parsePremiumPriceDisplay(), []);

  useEffect(() => {
    trackPaywallViewed();
  }, []);

  const sections = [
    { ...SECTION_META[0], title: report.love.title, preview: report.love.preview },
    { ...SECTION_META[1], title: report.career.title, preview: report.career.preview },
    { ...SECTION_META[2], title: report.wealth.title, preview: report.wealth.preview },
    { ...SECTION_META[3], title: report.yearly2027.title, preview: report.yearly2027.preview },
  ];

  const handleCheckout = async () => {
    setIsLoading(true);
    setError(null);
    trackCheckoutStarted(PREMIUM_PLAN_ID);
    trackInitiateCheckout({
      eventId: `checkout-${PREMIUM_PLAN_ID}-${Date.now()}`,
      value: price.value,
      currency: price.currency,
      contentIds: [PREMIUM_PLAN_ID],
      contentName: '雙曆深度解析報告',
    });
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          solarYear: result.birthData.solarYear,
          solarMonth: result.birthData.solarMonth,
          solarDay: result.birthData.solarDay,
          birthHour: result.birthData.birthHour,
        }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error || '目前無法開始付款，免費測算仍可正常使用。');
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError('目前無法開始付款，免費測算仍可正常使用。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="card-mystic p-5 md:p-7 space-y-5" aria-labelledby="premium-teaser-title">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 text-xs tracking-wide text-champagne">
            <Sparkles className="w-4 h-4" />
            深度報告預覽
          </p>
          <h3 id="premium-teaser-title" className="text-2xl font-bold gradient-text">
            解鎖你的雙曆深度解析
          </h3>
          <p className="text-sm text-champagne/80 leading-relaxed">
            免費結果維持完整開放。若你想看感情、事業、財運與 2027 逐月流年的更深一層，可用單次付費解鎖。
          </p>
        </div>
        <div className="rounded-xl border border-champagne/30 bg-champagne/10 px-4 py-3 text-center min-w-32">
          <p className="text-xs text-champagne/75">單次付費</p>
          <p className="text-2xl font-bold font-mono text-champagne">{PREMIUM_PRICE_DISPLAY}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <article
              key={section.key}
              className="relative overflow-hidden rounded-2xl border border-champagne/15 bg-navy/40 p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={cn('p-2 rounded-lg bg-gradient-to-br text-white', section.accent)}>
                  <Icon className="w-4 h-4" />
                </span>
                <h4 className="font-medium text-white flex items-center gap-2">
                  {section.title}
                  <Lock className="w-3.5 h-3.5 text-champagne/70" aria-hidden="true" />
                </h4>
              </div>
              <div className="relative">
                <p className="text-sm text-champagne/70 leading-relaxed blur-[3px] select-none">
                  {section.preview}
                </p>
                <div className="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent" />
              </div>
              <p className="mt-3 text-xs text-champagne/70">完整內容會在付款成功後立即開啟</p>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl border border-champagne/25 bg-gradient-to-r from-champagne/10 to-purple-500/10 p-4 space-y-3">
        <ul className="grid sm:grid-cols-3 gap-2 text-sm text-champagne/85">
          <li>單次付費解鎖</li>
          <li>免訂閱</li>
          <li>免註冊登入</li>
        </ul>
        <button
          type="button"
          onClick={handleCheckout}
          disabled={isLoading}
          className={cn(
            'w-full min-h-12 rounded-xl font-semibold text-base transition-all flex items-center justify-center gap-2',
            isLoading
              ? 'bg-champagne/20 text-champagne/70 cursor-not-allowed'
              : 'bg-gradient-to-r from-champagne to-champagne-dark text-navy shadow-lg shadow-champagne/30 hover:from-champagne/90 hover:to-champagne-dark/90'
          )}
        >
          {isLoading ? '正在前往付款頁…' : `單次付費解鎖 ${PREMIUM_PRICE_DISPLAY}`}
        </button>
        <p className="text-xs text-center text-champagne/70 leading-relaxed">
          付款由 Stripe 處理，支援信用卡與 Apple Pay／Google Pay。成功後你會拿到可收藏的收據連結，不必建立帳號。
        </p>
        {error && (
          <p className="text-sm text-center text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3 py-2">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
