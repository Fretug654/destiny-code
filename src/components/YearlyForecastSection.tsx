'use client';

import { useState, useMemo, useSyncExternalStore } from 'react';
import { Copy, Check, Calendar, Sparkles, Star } from 'lucide-react';
import { DualChartResult } from '@/utils/destinyCalculator';
import { calculateYearlyForecast, YearlyForecast } from '@/utils/yearlyForecast';
import { SITE_URL } from '@/lib/siteUrl';
import { cn } from '@/lib/utils';
import { trackYearlyForecastUsed } from '@/lib/analytics';

interface YearlyForecastSectionProps {
  result: DualChartResult;
}

function renderStars(count: number): string {
  return '★'.repeat(count) + '☆'.repeat(5 - count);
}

const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

export default function YearlyForecastSection({ result }: YearlyForecastSectionProps) {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const emptySubscribe = () => () => {};
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const currentYear = useMemo(() => {
    if (!mounted) return null;
    return new Date().getFullYear();
  }, [mounted]);

  const displayYear = selectedYear ?? currentYear ?? 2026;

  const forecast = useMemo<YearlyForecast | null>(() => {
    if (!mounted || currentYear === null) return null;
    return calculateYearlyForecast(result, displayYear);
  }, [mounted, currentYear, displayYear, result]);

  const handleCopy = async () => {
    if (!forecast) return;
    const bestLabel = forecast.bestMonths.map((m) => `${m}月`).join('、') || '—';
    const carefulLabel = forecast.carefulMonths.map((m) => `${m}月`).join('、') || '—';
    const text = `【天命密碼・雙曆反差・個人流年】
${forecast.year} 年・個人年 ${forecast.personalYear}
主題：${forecast.themeTitle}
${forecast.summary}
事業與學習：${forecast.careerTip}
感情與人際：${forecast.loveTip}
生活節奏：${forecast.healthTip}
旺月：${bestLabel}
留意月：${carefulLabel}
來源：${SITE_URL}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  if (!mounted) {
    return (
      <div className="card-mystic p-6 space-y-5 animate-pulse" aria-hidden="true">
        <div className="h-6 bg-navy/50 rounded w-1/3" />
        <div className="h-10 bg-navy/50 rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-navy/50 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const isThisYear = currentYear !== null && displayYear === currentYear;
  const isNextYear = currentYear !== null && displayYear === currentYear + 1;

  return (
    <div className="card-mystic p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h3 className="text-lg font-semibold text-champagne flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          你的個人流年
        </h3>
        <div className="flex bg-navy/50 rounded-lg p-1 border border-champagne/20" role="group" aria-label="選擇年份">
          <button
            type="button"
            aria-pressed={isThisYear}
            onClick={() => {
              setSelectedYear(null);
              trackYearlyForecastUsed();
            }}
            className={cn(
              'inline-flex items-center justify-center min-h-11 px-4 py-2 rounded-md text-sm font-medium transition-all motion-reduce:transition-none',
              isThisYear
                ? 'bg-champagne/20 text-champagne shadow-sm'
                : 'text-champagne/75 hover:text-champagne'
            )}
          >
            今年
          </button>
          <button
            type="button"
            aria-pressed={isNextYear}
            onClick={() => {
              setSelectedYear(currentYear !== null ? currentYear + 1 : null);
              trackYearlyForecastUsed();
            }}
            className={cn(
              'inline-flex items-center justify-center min-h-11 px-4 py-2 rounded-md text-sm font-medium transition-all motion-reduce:transition-none',
              isNextYear
                ? 'bg-purple-500/20 text-purple-400 shadow-sm'
                : 'text-champagne/75 hover:text-champagne'
            )}
          >
            明年
          </button>
        </div>
      </div>

      {forecast && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl bg-gradient-to-br from-purple-900/30 to-navy/50 border border-purple-500/20">
            <span className="text-champagne/80">{forecast.year} 年</span>
            <span className="px-3 py-1 rounded-full font-mono text-sm bg-champagne/15 text-champagne border border-champagne/30">
              個人年 {forecast.personalYear}
            </span>
            <span className="text-lg font-semibold text-champagne">{forecast.themeTitle}</span>
          </div>

          <div className="p-4 rounded-xl bg-navy/50 border border-champagne/10">
            <p className="text-champagne/80 leading-relaxed">{forecast.summary}</p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-champagne/10 to-transparent border border-champagne/20">
            <h4 className="font-medium text-champagne mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              事業與學習
            </h4>
            <p className="text-champagne/90">{forecast.careerTip}</p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500/10 to-transparent border border-pink-500/20">
            <h4 className="font-medium text-pink-400 mb-2 flex items-center gap-2">
              <Star className="w-4 h-4" />
              感情與人際
            </h4>
            <p className="text-champagne/90">{forecast.loveTip}</p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20">
            <h4 className="font-medium text-emerald-400 mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              生活節奏
            </h4>
            <p className="text-champagne/90">{forecast.healthTip}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {forecast.months.map((m) => {
              const isBest = forecast.bestMonths.includes(m.month);
              const isCareful = forecast.carefulMonths.includes(m.month);
              return (
                <div
                  key={m.month}
                  className={cn(
                    'relative p-3 rounded-xl border text-sm space-y-1.5',
                    isBest && 'border-champagne/60 bg-champagne/5',
                    isCareful && 'border-champagne/15 bg-navy/40 opacity-80',
                    !isBest && !isCareful && 'border-champagne/20 bg-navy/30'
                  )}
                >
                  {isBest && (
                    <span className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-champagne/20 text-champagne">
                      旺
                    </span>
                  )}
                  {isCareful && (
                    <span className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-navy-light text-champagne/75">
                      留意
                    </span>
                  )}
                  <p className="font-medium text-champagne">{MONTH_LABELS[m.month - 1]}</p>
                  <p
                    className="text-champagne/70 text-xs tracking-wider"
                    aria-label={`${m.stars} 顆星`}
                  >
                    <span aria-hidden="true">{renderStars(m.stars)}</span>
                  </p>
                  <p className="text-champagne/90 font-medium">{m.keyword}</p>
                  <p className="text-champagne/75 text-xs leading-snug">{m.tip}</p>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full min-h-11 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-colors font-medium text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/60 motion-reduce:transition-none"
          >
            <Copy className="w-4 h-4" />
            複製我的流年摘要
            {copied && (
              <span className="flex items-center gap-1 text-emerald-400">
                <Check className="w-4 h-4" />
                已複製
              </span>
            )}
          </button>
        </>
      )}

      <p className="text-xs text-champagne/75 text-center leading-relaxed">
        流年內容僅供娛樂與自我反思，不構成任何專業建議。
      </p>
    </div>
  );
}