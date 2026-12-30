'use client';

import { useState, useMemo, useSyncExternalStore } from 'react';
import { Copy, Check, Star, Calendar, Sparkles, Sun, Moon, Palette, Hash, MessageSquare } from 'lucide-react';
import { DualChartResult } from '@/utils/destinyCalculator';
import { calculateDailyFortune, calculateMonthlyFortune, DailyFortune, MonthlyFortune } from '@/utils/fortuneCalculator';
import { SITE_URL } from '@/lib/siteUrl';
import { cn } from '@/lib/utils';

interface FortuneSectionProps {
  result: DualChartResult;
}

export default function FortuneSection({ result }: FortuneSectionProps) {
  const [tab, setTab] = useState<'day' | 'month'>('day');
  const [copied, setCopied] = useState(false);

  // Mounted flag without useEffect/setState
  const emptySubscribe = () => () => {};
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const daily = useMemo<DailyFortune | null>(() => {
    if (!mounted) return null;
    return calculateDailyFortune(result, new Date());
  }, [mounted, result]);

  const monthly = useMemo<MonthlyFortune | null>(() => {
    if (!mounted) return null;
    return calculateMonthlyFortune(result, new Date());
  }, [mounted, result]);

  const handleCopy = async () => {
    if (!daily) return;
    const text = `【天命密碼・雙曆反差・每日運勢】
${daily.dateLabel}
能量分：${daily.energyScore} 分
主題：${daily.themeTitle}
外在行動：${daily.outerAdvice}
內在覺察：${daily.innerAdvice}
幸運色：${daily.luckyColor}
幸運數字：${daily.luckyNumber}
今日小建議：${daily.luckyAction}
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
        <div className="h-10 bg-navy/50 rounded" />
        <div className="h-10 bg-navy/50 rounded" />
        <div className="h-10 bg-navy/50 rounded" />
      </div>
    );
  }

  return (
    <div className="card-mystic p-6 space-y-5">
      {/* Header + Tab Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h3 className="text-lg font-semibold text-champagne flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          你的雙曆運勢
        </h3>
        <div className="flex bg-navy/50 rounded-lg p-1 border border-champagne/20" role="tablist">
          <button
            role="tab"
            aria-selected={tab === 'day'}
            onClick={() => setTab('day')}
            className={cn(
              'inline-flex items-center justify-center min-h-11 px-4 py-2 rounded-md text-sm font-medium transition-all',
              tab === 'day'
                ? 'bg-champagne/20 text-champagne shadow-sm'
                : 'text-champagne/75 hover:text-champagne'
            )}
          >
            <Sun className="w-4 h-4 inline mr-1" />
            今日運勢
          </button>
          <button
            role="tab"
            aria-selected={tab === 'month'}
            onClick={() => setTab('month')}
            className={cn(
              'inline-flex items-center justify-center min-h-11 px-4 py-2 rounded-md text-sm font-medium transition-all',
              tab === 'month'
                ? 'bg-purple-500/20 text-purple-400 shadow-sm'
                : 'text-champagne/75 hover:text-champagne'
            )}
          >
            <Moon className="w-4 h-4 inline mr-1" />
            本月運勢
          </button>
        </div>
      </div>

      {/* Today Tab */}
      {tab === 'day' && daily && (
        <div className="space-y-4">
          {/* Date & Energy Score */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl bg-gradient-to-br from-purple-900/30 to-navy/50 border border-purple-500/20">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-champagne" />
              <span className="text-champagne/80">{daily.dateLabel}</span>
            </div>
            <div className="flex items-center gap-3">
              <Star className="w-5 h-5 text-champagne" />
              <span className="text-2xl font-bold font-mono text-white">{daily.energyScore} 分</span>
              <span className="text-sm text-champagne/75">能量指數</span>
            </div>
          </div>

          {/* Theme Title */}
          <div className="p-4 rounded-xl bg-navy/50 border border-champagne/10">
            <h4 className="font-medium text-champagne mb-2 flex items-center gap-2">
              <Star className="w-4 h-4" />
              主題：{daily.themeTitle}
            </h4>
            <p className="text-champagne/80">{daily.themeTitle} 的能量主導今天，順應這股流向會更順遂。</p>
          </div>

          {/* Outer Advice */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-champagne/10 to-transparent border border-champagne/20">
            <h4 className="font-medium text-champagne mb-2 flex items-center gap-2">
              <Sun className="w-4 h-4" />
              今日外在行動
            </h4>
            <p className="text-champagne/90">{daily.outerAdvice}</p>
          </div>

          {/* Inner Advice */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-500/20">
            <h4 className="font-medium text-purple-400 mb-2 flex items-center gap-2">
              <Moon className="w-4 h-4" />
              今日內在覺察
            </h4>
            <p className="text-champagne/90">{daily.innerAdvice}</p>
          </div>

          {/* Three Chips */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-navy/50 border border-champagne/20">
              <Palette className="w-4 h-4 text-champagne" />
              <span className="text-sm text-champagne/80">幸運色：{daily.luckyColor}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-navy/50 border border-champagne/20">
              <Hash className="w-4 h-4 text-champagne" />
              <span className="text-sm text-champagne/80">幸運數字：{daily.luckyNumber}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-navy/50 border border-champagne/20 flex-1 min-w-0 max-w-full">
              <MessageSquare className="w-4 h-4 text-champagne" />
              <span className="text-sm text-champagne/80">今日小建議：{daily.luckyAction}</span>
            </div>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="w-full min-h-11 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-colors font-medium text-sm"
          >
            <Copy className="w-4 h-4" />
            複製今日運勢
            {copied && <Check className="w-4 h-4 text-emerald-400 animate-pop" />}
          </button>
        </div>
      )}

      {/* Month Tab */}
      {tab === 'month' && monthly && (
        <div className="space-y-4">
          {/* Month Label & Theme */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl bg-gradient-to-br from-purple-900/30 to-navy/50 border border-purple-500/20">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-purple-400" />
              <span className="text-purple-400">{monthly.monthLabel}</span>
            </div>
            <span className={cn(
              'px-3 py-1 rounded-full font-medium text-sm',
              'bg-purple-500/20 text-purple-400 border border-purple-500/30'
            )}>
              {monthly.themeTitle}
            </span>
          </div>

          {/* Summary */}
          <div className="p-4 rounded-xl bg-navy/50 border border-champagne/10">
            <h4 className="font-medium text-champagne mb-2">本月總結</h4>
            <p className="text-champagne/80 leading-relaxed">{monthly.summary}</p>
          </div>

          {/* Career Tip */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-champagne/10 to-transparent border border-champagne/20">
            <h4 className="font-medium text-champagne mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              工作／學業
            </h4>
            <p className="text-champagne/90">{monthly.careerTip}</p>
          </div>

          {/* Love Tip */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500/10 to-transparent border border-pink-500/20">
            <h4 className="font-medium text-pink-400 mb-2 flex items-center gap-2">
              <Star className="w-4 h-4" />
              感情／人際
            </h4>
            <p className="text-champagne/90">{monthly.loveTip}</p>
          </div>

          {/* Reminder */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/10 to-transparent border border-orange-500/20">
            <h4 className="font-medium text-orange-400 mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              本月關鍵提醒
            </h4>
            <p className="text-champagne/90">{monthly.reminder}</p>
          </div>
        </div>
      )}
    </div>
  );
}