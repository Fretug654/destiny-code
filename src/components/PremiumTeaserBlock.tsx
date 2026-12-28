'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Calendar, Heart, Lock, Sparkles, Wallet } from 'lucide-react';
import type { DualChartResult, BirthData } from '@/utils/destinyCalculator';
import { buildPremiumDepthReport } from '@/lib/premiumReport';
import { PREMIUM_PRICE_DISPLAY, parsePremiumPriceDisplay } from '@/lib/premiumPrice';
import { NUMBER_READINGS } from '@/lib/readings';
import { isReadingNumber } from '@/lib/resultSlug';
import { trackCheckoutStarted, trackPaywallViewed } from '@/lib/analytics';
import { trackInitiateCheckout } from '@/lib/adPixels';
import { cn } from '@/lib/utils';

const PREMIUM_PLAN_ID = 'premium_depth';

type PremiumTeaserBlockProps = {
  result: DualChartResult & { birthData: BirthData };
};

const SECTION_META = [
  {
    key: 'love',
    icon: Heart,
    accent: 'from-pink-500 to-rose-500',
    deliverable: '含外在與內在感情模式、雙曆反差課題，以及可練習的相處建議',
  },
  {
    key: 'career',
    icon: Briefcase,
    accent: 'from-sky-500 to-indigo-500',
    deliverable: '含外在職場形象、內在天命課題、優勢與盲點，以及反差提醒',
  },
  {
    key: 'wealth',
    icon: Wallet,
    accent: 'from-amber-500 to-yellow-500',
    deliverable: '含雙曆財運底色、金錢決策拉扯，以及每月現金流與合作分潤做法',
  },
  {
    key: 'yearly2027',
    icon: Calendar,
    accent: 'from-purple-500 to-fuchsia-500',
    deliverable: '含 2027 全年主題總覽，以及 12 個月感情／事業／財運逐月關鍵字與建議',
  },
] as const;

const TRUST_CHECKS = [
  '✓ 一次買斷，絕無自動續費',
  '✓ 免註冊登入，付款後立刻開啟',
  '✓ 專屬收據連結，可永久收藏或列印存檔',
] as const;

const SENTENCE_END = new Set(['。', '！', '？']);
const CLAUSE_END = new Set(['。', '！', '？', '，', '：', '；']);

function archetypeTitle(lifePathNumber: number, fallback: string): string {
  if (!isReadingNumber(lifePathNumber)) return fallback;
  return NUMBER_READINGS[lifePathNumber]?.title || fallback;
}

function contrastPercent(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return String(Math.round(value));
}

function isInsideQuotes(chars: string[], index: number): boolean {
  let square = 0;
  let corner = 0;
  for (let i = 0; i < index; i += 1) {
    if (chars[i] === '【') square += 1;
    if (chars[i] === '】') square = Math.max(0, square - 1);
    if (chars[i] === '「') corner += 1;
    if (chars[i] === '」') corner = Math.max(0, corner - 1);
  }
  return square > 0 || corner > 0;
}

function splitPreviewLead(preview: string): { lead: string; rest: string } {
  const chars = [...preview.trim()];
  if (chars.length === 0) return { lead: '', rest: '' };

  let sentenceEnd = -1;
  for (let i = 0; i < chars.length; i += 1) {
    if (SENTENCE_END.has(chars[i]) && !isInsideQuotes(chars, i)) {
      sentenceEnd = i;
      break;
    }
  }

  if (sentenceEnd >= 0 && sentenceEnd + 1 <= 32) {
    return {
      lead: chars.slice(0, sentenceEnd + 1).join(''),
      rest: chars.slice(sentenceEnd + 1).join('').trim(),
    };
  }

  let clauseEnd = -1;
  const windowEnd = Math.min(chars.length - 1, 25);
  for (let i = 15; i <= windowEnd; i += 1) {
    if (CLAUSE_END.has(chars[i]) && !isInsideQuotes(chars, i)) {
      clauseEnd = i;
    }
  }

  if (clauseEnd < 0) {
    for (let i = 11; i < Math.min(chars.length, 16); i += 1) {
      if (CLAUSE_END.has(chars[i]) && !isInsideQuotes(chars, i)) {
        clauseEnd = i;
      }
    }
  }

  if (clauseEnd < 0) {
    for (let i = 26; i < Math.min(chars.length, 34); i += 1) {
      if (CLAUSE_END.has(chars[i]) && !isInsideQuotes(chars, i)) {
        clauseEnd = i;
        break;
      }
    }
  }

  if (clauseEnd >= 0) {
    return {
      lead: chars.slice(0, clauseEnd + 1).join(''),
      rest: chars.slice(clauseEnd + 1).join('').trim(),
    };
  }

  let cut = Math.min(22, chars.length);
  while (cut < chars.length && isInsideQuotes(chars, cut)) {
    cut += 1;
  }

  return {
    lead: chars.slice(0, cut).join(''),
    rest: chars.slice(cut).join('').trim(),
  };
}

export default function PremiumTeaserBlock({ result }: PremiumTeaserBlockProps) {
  const report = useMemo(() => buildPremiumDepthReport(result), [result]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const price = useMemo(() => parsePremiumPriceDisplay(), []);
  const displayPrice = PREMIUM_PRICE_DISPLAY;
  const contrastLabel = contrastPercent(result.contrastIndex);
  const solarArchetype = archetypeTitle(result.solar.lifePathNumber, '外在性格');
  const lunarArchetype = archetypeTitle(result.lunar.lifePathNumber, '內在天命');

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
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <p className="inline-flex items-center gap-2 text-xs tracking-wide text-champagne">
            <Sparkles className="w-4 h-4" />
            深度報告預覽
          </p>
          <h3 id="premium-teaser-title" className="text-2xl font-bold gradient-text leading-snug">
            解鎖你的雙曆深度報告：把 {contrastLabel}% 拆進 2027 全年
          </h3>
          <p className="text-sm text-champagne/80 leading-relaxed">
            免費結果已完整保留。想看你的外在「{solarArchetype}」與內在「{lunarArchetype}」如何影響感情、事業、財運與 2027 十二個月節奏，可一次買斷開啟完整解析。
          </p>
        </div>
        <div className="rounded-xl border border-champagne/30 bg-champagne/10 px-4 py-3 text-center sm:min-w-40 shrink-0">
          <p className="inline-flex items-center justify-center rounded-full border border-champagne/35 bg-navy/40 px-2.5 py-0.5 text-[11px] tracking-wide text-champagne">
            一次買斷 · 不續費
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-champagne">{displayPrice}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-champagne/70">
            約 NT$280／US$9，依發卡銀行即時匯率結算
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {sections.map((section) => {
          const Icon = section.icon;
          const { lead, rest } = splitPreviewLead(section.preview);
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
              <div className="relative min-h-16">
                <p className="text-sm leading-relaxed">
                  <span className="text-champagne/90">{lead}</span>
                  {rest ? (
                    <span className="text-champagne/55 blur-[3.5px] select-none" aria-hidden="true">
                      {rest}
                    </span>
                  ) : null}
                </p>
                {rest ? (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-navy/80 via-navy/35 to-transparent" />
                ) : null}
              </div>
              <p className="mt-3 text-xs text-champagne/75 leading-relaxed">{section.deliverable}</p>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl border border-champagne/25 bg-gradient-to-r from-champagne/10 to-purple-500/10 p-4 space-y-3">
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-champagne/90">
          {TRUST_CHECKS.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-champagne/15 bg-navy/30 px-3 py-2 leading-relaxed"
            >
              {item}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={handleCheckout}
          disabled={isLoading}
          className={cn(
            'w-full min-h-12 rounded-xl font-semibold text-base transition-all flex items-center justify-center gap-2 px-3 text-center',
            isLoading
              ? 'bg-champagne/20 text-champagne/70 cursor-not-allowed'
              : 'bg-gradient-to-r from-champagne to-champagne-dark text-navy shadow-lg shadow-champagne/30 hover:from-champagne/90 hover:to-champagne-dark/90'
          )}
        >
          {isLoading ? '正在前往付款頁…' : `立即解鎖我的 2027 完整深度報告（${displayPrice}）`}
        </button>
        <p className="text-xs text-center text-champagne/70 leading-relaxed">
          由 Stripe 安全加密處理，支援信用卡、Apple Pay 與 Google Pay。成功後立即顯示完整報告並提供可收藏的收據連結。
        </p>
        <p className="text-xs text-center text-champagne/70 leading-relaxed">
          數位報告解鎖後原則上不退費；若遇重複扣款或技術異常，我們將提供全額退費。詳見
          <Link href="/terms" className="underline underline-offset-2 hover:text-champagne transition-colors mx-0.5">
            服務條款
          </Link>
          。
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
