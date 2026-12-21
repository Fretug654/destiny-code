'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import { Sparkles, Moon, Sun, Share2, Check, Info, AlertCircle, Heart, ImageDown, Users } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { calculateDualDestiny } from '@/utils/destinyCalculator';
import { hasPremiumAccess } from '@/services/userService';
import { ENABLE_PAYWALL } from '@/lib/features';
import { parseBirthDateParam } from '@/utils/compareCalculator';
import SiteFooter from '@/components/SiteFooter';
import BrandMark from '@/components/BrandMark';
import CharacterShowcaseStrip from '@/components/CharacterShowcaseStrip';

// Dynamic imports for heavy components
const BirthInputForm = dynamic(() => import('@/components/BirthInputForm').then(m => m.default), {
  loading: () => (
    <div className="w-full max-w-md mx-auto space-y-6 animate-pulse">
      <div className="h-12 bg-navy/50 rounded-xl" />
      <div className="h-12 bg-navy/50 rounded-xl" />
      <div className="h-14 bg-navy/50 rounded-xl" />
    </div>
  ),
  ssr: false,
});

const DualChartVisualizer = dynamic(() => import('@/components/DualChartVisualizer').then(m => m.default), {
  loading: () => (
    <div className="space-y-6 animate-pulse">
      <div className="h-64 bg-navy/50 rounded-2xl" />
      <div className="grid md:grid-cols-2 gap-4">
        <div className="h-80 bg-navy/50 rounded-2xl" />
        <div className="h-80 bg-navy/50 rounded-2xl" />
      </div>
      <div className="h-48 bg-navy/50 rounded-xl" />
    </div>
  ),
  ssr: false,
});

const PaywallReportCard = dynamic(() => import('@/components/PaywallReportCard').then(m => m.default), {
  loading: () => (
    <div className="space-y-4 animate-pulse">
      <div className="h-24 bg-navy/50 rounded-xl" />
      <div className="space-y-3">
        <div className="h-32 bg-navy/50 rounded-xl" />
        <div className="h-32 bg-navy/50 rounded-xl" />
        <div className="h-32 bg-navy/50 rounded-xl" />
      </div>
    </div>
  ),
  ssr: false,
});

const ShareCardModal = dynamic(() => import('@/components/ShareCardModal').then(m => m.default), {
  loading: () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <div className="relative w-full max-w-md animate-slide-up bg-navy/95 border border-champagne/30 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-12 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-3 border-champagne/30 border-t-champagne rounded-full animate-spin" />
          <p className="mt-4 text-champagne/60 text-sm">載入分享圖卡中…</p>
        </div>
      </div>
    </div>
  ),
  ssr: false,
});

const CompareSection = dynamic(() => import('@/components/CompareSection').then(m => m.default), {
  loading: () => (
    <div className="card-mystic p-6 space-y-5 animate-pulse">
      <div className="h-6 bg-navy/50 rounded w-1/3" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="h-10 bg-navy/50 rounded" />
    </div>
  ),
  ssr: false,
});

const FortuneSection = dynamic(() => import('@/components/FortuneSection').then(m => m.default), {
  loading: () => (
    <div className="card-mystic p-6 space-y-5 animate-pulse">
      <div className="h-6 bg-navy/50 rounded w-1/3" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="h-10 bg-navy/50 rounded" />
    </div>
  ),
  ssr: false,
});

const TarotSection = dynamic(() => import('@/components/TarotSection').then(m => m.default), {
  loading: () => (
    <div className="card-mystic p-6 space-y-5 animate-pulse">
      <div className="h-6 bg-navy/50 rounded w-1/3" />
      <div className="h-48 bg-navy/50 rounded-xl mx-auto max-w-xs" />
      <div className="h-10 bg-navy/50 rounded" />
    </div>
  ),
  ssr: false,
});

const YearlyForecastSection = dynamic(() => import('@/components/YearlyForecastSection').then(m => m.default), {
  loading: () => (
    <div className="card-mystic p-6 space-y-5 animate-pulse">
      <div className="h-6 bg-navy/50 rounded w-1/3" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="h-24 bg-navy/50 rounded-xl" />
        <div className="h-24 bg-navy/50 rounded-xl" />
        <div className="h-24 bg-navy/50 rounded-xl" />
        <div className="h-24 bg-navy/50 rounded-xl" />
      </div>
    </div>
  ),
  ssr: false,
});

const ReturnToolsSection = dynamic(() => import('@/components/ReturnToolsSection').then(m => m.default), {
  loading: () => (
    <div className="card-mystic p-6 space-y-5 animate-pulse">
      <div className="h-6 bg-navy/50 rounded w-1/3" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="h-10 bg-navy/50 rounded" />
      <div className="h-10 bg-navy/50 rounded" />
    </div>
  ),
  ssr: false,
});

const WelcomeBackBanner = dynamic(() => import('@/components/WelcomeBackBanner').then(m => m.default), {
  loading: () => <div className="animate-pulse h-20 bg-navy/50 rounded-xl" />,
  ssr: false,
});

// Safe subscribe function for useSyncExternalStore (no-op)
const emptySubscribe = () => () => {};

type DualDestinyResult = ReturnType<typeof calculateDualDestiny>;

type BirthSubmitPayload = {
  solarDate: Date;
  birthHour?: number;
};

export default function HomePage() {
  const [result, setResult] = useState<DualDestinyResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Read ?a=YYYY-MM-DD safely without useSearchParams (Next 16 cacheComponents breaks unsuspensed useSearchParams)
  // and without useEffect+setState (react-hooks/set-state-in-effect)
  const invitedDate = useSyncExternalStore(
    emptySubscribe,
    () => parseBirthDateParam(new URLSearchParams(window.location.search).get('a')),
    () => null
  );

  const handleSubmit = useCallback(async (birthData: BirthSubmitPayload) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Small delay for UX
      await new Promise(resolve => setTimeout(resolve, 800));

      if (!birthData?.solarDate) {
        throw new Error('缺少出生日期資料');
      }

      const calculation = calculateDualDestiny(birthData.solarDate, birthData.birthHour);

      if (!calculation || !calculation.solar || !calculation.lunar) {
        throw new Error('計算結果異常，資料不完整');
      }

      setResult(calculation);

      // Check premium status
      const premium = await hasPremiumAccess();
      setIsUnlocked(premium);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '計算過程發生未知錯誤';
      setError(msg);
      console.error('計算錯誤:', err);
      alert(`計算失敗：${msg}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCopyShare = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(null), 2000);
    } catch {
      setError('複製失敗，請手動複製');
    }
  }, []);

  const handleShare = useCallback(async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '天命密碼測試結果',
          text,
        });
      } catch {
        handleCopyShare(text);
      }
    } else {
      handleCopyShare(text);
    }
  }, [handleCopyShare]);

  const handleUnlockChange = useCallback((unlocked: boolean) => {
    setIsUnlocked(unlocked);
  }, []);

  const handleReset = useCallback(() => {
    setResult(null);
    setIsUnlocked(false);
    setError(null);
    setCopiedText(null);
    setShowShareModal(false);
  }, []);

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Background Effects */}
      <div className="fixed inset-0 star-field z-0 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-1 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-2 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-3 pointer-events-none" aria-hidden="true" />

      {/* Gradient overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-navy via-navy to-cosmic-purple z-0 pointer-events-none" aria-hidden="true" />

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <header className="px-4 py-6 md:px-8 lg:px-16">
          <nav className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BrandMark size={40} className="rounded-xl shadow-lg shadow-champagne/10" />
              <div className="flex flex-col">
                <span className="font-display font-bold text-xl md:text-2xl gradient-text leading-tight">
                  天命密碼
                </span>
                <span className="text-[10px] md:text-xs text-champagne/45 tracking-wide">鐵畫狂墨 · 雙曆命理</span>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <Link href="/methodology" className="text-sm text-champagne/60 hover:text-champagne transition-colors">
                計算方式
              </Link>
              <span className="text-sm text-champagne/60">雙曆命理解碼</span>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 md:py-16">
          <div className="w-full max-w-4xl mx-auto">
            {result ? (
              // Results View
              <div className="space-y-8 animate-fade-in">
                {/* Result Header */}
                <div className="text-center mb-4">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-champagne/10 border border-champagne/30 text-champagne text-sm font-medium mb-4">
                    <Check className="w-4 h-4" />
                    解碼完成
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-2">
                    你的雙曆命運藍圖
                  </h2>
                  <p className="text-champagne/60">
                    陽曆 {result.birthData.solarYear} 年 {result.birthData.solarMonth} 月 {result.birthData.solarDay} 日
                    {result.birthData.birthHour !== undefined && ` · ${result.birthData.birthHour} 時`}
                    → 農曆 {result.birthData.lunarYear} 年 {result.birthData.lunarMonth} 月 {result.birthData.lunarDay} 日
                    {result.birthData.isLeapMonth && '（閏月）'}
                  </p>
                </div>

                {/* Dual Chart Visualizer */}
                <DualChartVisualizer
                  result={result}
                  onCopyShare={handleCopyShare}
                  onShare={handleShare}
                  onOpenShareCard={() => setShowShareModal(true)}
                />

                {/* Fortune Section */}
                <FortuneSection result={result} />

                {/* Tarot Section */}
                <TarotSection result={result} />

                {/* Yearly Forecast Section */}
                <YearlyForecastSection result={result} />

                {/* Compare Section */}
                <CompareSection
                  personA={result}
                  personABirth={result.birthData}
                  initialPartnerDate={invitedDate}
                />

                {/* Return Tools Section */}
                <ReturnToolsSection birthData={result.birthData} />

                {/* Paywall Report Card */}
                {ENABLE_PAYWALL && (
                  <PaywallReportCard
                    deepReport={result.deepReportPreview}
                    isUnlocked={isUnlocked}
                    onUnlockChange={handleUnlockChange}
                  />
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <button
                    onClick={handleReset}
                    className="flex-1 py-3 px-6 rounded-xl bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-all font-medium flex items-center justify-center gap-2"
                  >
                    <Moon className="w-4 h-4" />
                    重新測算
                  </button>
                  <button
                    onClick={() => setShowShareModal(true)}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-champagne to-champagne-dark text-navy hover:from-champagne/90 hover:to-champagne-dark/90 transition-all font-medium flex items-center justify-center gap-2 shadow-lg shadow-champagne/30"
                  >
                    <ImageDown className="w-4 h-4" />
                    生成分享圖卡
                  </button>
                  <button
                    onClick={() => handleShare(result.shareableText)}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-500 hover:to-purple-600 transition-all font-medium flex items-center justify-center gap-2 shadow-lg shadow-purple-500/30"
                  >
                    <Share2 className="w-4 h-4" />
                    分享結果
                  </button>
                </div>
              </div>
            ) : (
              // Initial Hero View
              <div className="text-center space-y-8 animate-fade-in">
                {/* Invite Banner */}
                {invitedDate && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-champagne/20 to-purple-500/20 border border-champagne/40 animate-slide-up">
                    <p className="text-champagne text-sm text-center">
                      <Users className="w-4 h-4 inline-block align-middle mr-1" />
                      有人邀請你對比雙曆反差！輸入你的陽曆生日，解碼後即可直接查看你們的默契指數。
                    </p>
                  </div>
                )}

                {/* Logo/Icon */}
                <div className="relative inline-block">
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-gradient-to-br from-champagne/20 to-purple-500/20 border border-champagne/30 flex items-center justify-center mx-auto animate-pulse-glow">
                    <Sparkles className="w-12 h-12 md:w-16 md:h-16 text-champagne" />
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-8 h-8 md:w-10 md:h-10 bg-champagne rounded-full flex items-center justify-center animate-float">
                    <Moon className="w-5 h-5 text-navy" />
                  </div>
                </div>

                {/* Headline */}
                <div className="space-y-4">
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                    <span className="gradient-text">雙曆命理</span>，解碼
                    <br />
                    <span className="gradient-text-purple">真實的你</span>
                  </h1>
                  <p className="text-lg md:text-xl text-champagne/60 max-w-2xl mx-auto leading-relaxed">
                    90% 的命理工具只看陽曆。我們結合<strong className="text-white">農曆陰曆</strong>，
                    揭示<strong className="text-champagne">外在性格</strong>與<strong className="text-purple-400">內在天命</strong>的反差指數。
                    僅需輸入陽曆生日，農曆自動換算，發現世人看不見的另一個你。
                  </p>
                </div>

                {/* Trust Badges */}
                <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 text-sm text-champagne/50">
                  <span className="flex items-center gap-1.5">
                    <Info className="w-4 h-4" />
                    不收集個資
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-pink-400" />
                    本地計算
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    免費核心功能
                  </span>
                </div>

                {/* Welcome Back Banner */}
                <WelcomeBackBanner
                  onOpen={(saved) => handleSubmit({
                    solarDate: new Date(saved.year, saved.month - 1, saved.day),
                    birthHour: saved.hour,
                  })}
                />

                {/* Birth Input Form */}
                <div className="max-w-md mx-auto">
                  <BirthInputForm
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
                    defaultDate="1990-05-15"
                    defaultHour="12"
                  />
                </div>

                <CharacterShowcaseStrip />

                {/* Features Preview */}
                <div className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto pt-8">
                  {[
                    { icon: Sun, title: '陽曆外在性格', desc: '生命路徑、天賦數、九宮格、流年' },
                    { icon: Moon, title: '陰曆內在天命', desc: '隱藏命格、潛意識天賦、因果課題' },
                    { icon: Sparkles, title: '反差指數與洞察', desc: '內外反差百分比、社交分享卡、人格洞察' },
                  ].map((feature, i) => (
                    <div
                      key={i}
                      className="card-mystic p-5 text-center group"
                      style={{ animationDelay: `${i * 100}ms` }}
                    >
                      <div className="p-3 rounded-xl bg-gradient-to-br from-champagne/10 to-purple-500/10 border border-champagne/20 inline-block mb-3 group-hover:border-champagne/40 transition-colors">
                        <feature.icon className="w-6 h-6 text-champagne" />
                      </div>
                      <h4 className="font-semibold text-white mb-1">{feature.title}</h4>
                      <p className="text-sm text-champagne/60">{feature.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error Toast */}
            {error && (
              <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm shadow-xl">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              </div>
            )}

            {/* Copied Toast */}
            {copiedText && (
              <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm shadow-xl">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  已複製到剪貼簿
                </div>
              </div>
            )}

            {/* Share Card Modal */}
            {result && (
              <ShareCardModal
                open={showShareModal}
                onClose={() => setShowShareModal(false)}
                result={result}
                birthData={result.birthData}
              />
            )}
          </div>
        </section>

        <SiteFooter />
      </main>
    </div>
  );
}