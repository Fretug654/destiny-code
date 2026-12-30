'use client';

import { useState, useMemo, useSyncExternalStore } from 'react';
import { Copy, Check, Sparkles, Star } from 'lucide-react';
import { DualChartResult } from '@/utils/destinyCalculator';
import { drawDailyTarot, DailyTarot } from '@/utils/tarotCalculator';
import { SITE_URL } from '@/lib/siteUrl';
import { cn } from '@/lib/utils';
import { trackTarotUsed } from '@/lib/analytics';

interface TarotSectionProps {
  result: DualChartResult;
}

const THEME_LABELS: Record<DailyTarot['theme'], string> = {
  love: '感情與人際',
  career: '事業與學習',
  self: '自我成長',
};

export default function TarotSection({ result }: TarotSectionProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const revealTarot = () => {
    setRevealed(true);
    trackTarotUsed();
  };

  const emptySubscribe = () => () => {};
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const tarot = useMemo<DailyTarot | null>(() => {
    if (!mounted) return null;
    return drawDailyTarot(result, new Date());
  }, [mounted, result]);

  const handleCopy = async () => {
    if (!tarot) return;
    const { card, theme } = tarot;
    const text = `【天命密碼・雙曆反差・每日塔羅】
${tarot.dateLabel}
牌：${card.name}（${card.nameEn}）
主題向度：${THEME_LABELS[theme]}
訊息：${card.message}
今日小行動：${card.action}
${tarot.note}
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
        <div className="h-48 bg-navy/50 rounded-xl mx-auto max-w-xs" />
        <div className="h-10 bg-navy/50 rounded" />
      </div>
    );
  }

  return (
    <div className="card-mystic p-6 space-y-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-champagne flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          每日一張塔羅牌
        </h3>
        <p className="text-sm text-champagne/75">
          同一天、同一個生日，抽到的牌會一樣
        </p>
      </div>

      <div className="flex flex-col items-center gap-6">
        <div
          className={cn(
            'relative w-full max-w-xs aspect-[2/3] perspective-[1000px]',
            revealed && 'motion-safe:animate-none'
          )}
        >
          {!revealed ? (
            <button
              type="button"
              onClick={revealTarot}
              className={cn(
                'w-full h-full rounded-2xl border-2 border-champagne/80',
                'bg-gradient-to-br from-navy via-purple-950/80 to-navy',
                'flex flex-col items-center justify-center gap-4',
                'shadow-lg shadow-champagne/10',
                'hover:border-champagne hover:shadow-champagne/20',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/60',
                'transition-colors motion-reduce:transition-none'
              )}
              aria-label="翻開今日的牌"
            >
              <Star className="w-12 h-12 text-champagne/90 fill-champagne/20" aria-hidden />
              <span className="text-champagne font-medium">翻開今日的牌</span>
            </button>
          ) : (
            tarot && (
              <div
                className={cn(
                  'w-full h-full rounded-2xl border border-purple-500/30',
                  'bg-gradient-to-br from-purple-900/40 to-navy/80 p-5',
                  'flex flex-col justify-between',
                  'motion-safe:animate-fade-in',
                  'motion-reduce:animate-none'
                )}
              >
                <div className="text-center space-y-1">
                  <p className="text-xs text-champagne/75">{tarot.dateLabel}</p>
                  <h4 className="text-xl font-bold text-champagne">{tarot.card.name}</h4>
                  <p className="text-sm text-champagne/75 font-mono">{tarot.card.nameEn}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {tarot.card.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2.5 py-1 rounded-full text-xs bg-champagne/10 text-champagne border border-champagne/25"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-champagne/90 text-center leading-relaxed">{tarot.card.message}</p>
                <div className="space-y-2">
                  <p className="text-xs text-champagne/75 uppercase tracking-wide">今日小行動</p>
                  <p className="text-sm text-champagne">{tarot.card.action}</p>
                </div>
                <div className="p-3 rounded-lg bg-navy/50 border border-purple-500/20">
                  <p className="text-xs text-purple-400 mb-1">{THEME_LABELS[tarot.theme]}</p>
                  <p className="text-sm text-champagne/80">{tarot.note}</p>
                </div>
              </div>
            )
          )}
        </div>

        {!revealed && (
          <button
            type="button"
            onClick={revealTarot}
            className="w-full max-w-xs min-h-11 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-champagne/15 text-champagne border border-champagne/40 hover:bg-champagne/25 transition-colors font-medium text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/60 motion-reduce:transition-none"
          >
            翻開今日的牌
          </button>
        )}

        {revealed && tarot && (
          <button
            type="button"
            onClick={handleCopy}
            className="w-full min-h-11 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-colors font-medium text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/60 motion-reduce:transition-none"
          >
            <Copy className="w-4 h-4" />
            複製今日塔羅
            {copied && (
              <span className="flex items-center gap-1 text-emerald-400">
                <Check className="w-4 h-4" />
                已複製
              </span>
            )}
          </button>
        )}
      </div>

      <p className="text-xs text-champagne/75 text-center leading-relaxed">
        塔羅牌僅供娛樂與自我反思，不構成任何專業建議。
      </p>
    </div>
  );
}