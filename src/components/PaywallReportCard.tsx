'use client';

import { useState } from 'react';
import { Lock, Unlock, Sparkles, Brain, Calendar, Eye, EyeOff, ChevronDown, ChevronUp, CreditCard, Gift } from 'lucide-react';
import { DeepReportLocked } from '@/utils/destinyCalculator';
import { PAYMENT_PLANS, formatPrice, mockSuccessfulPaymentForTesting } from '@/services/paymentService';
import { upgradeToPremium, hasPremiumAccess, getCurrentUser } from '@/services/userService';
import { cn } from '@/lib/utils';

interface PaywallReportCardProps {
  deepReport: DeepReportLocked;
  isUnlocked?: boolean;
  onUnlockChange?: (unlocked: boolean) => void;
  className?: string;
}

const REPORT_SECTIONS = [
  {
    id: 'hiddenDestiny',
    title: '農曆隱藏天命深度報告',
    icon: Brain,
    description: '解鎖您靈魂層面的核心課題、前世緣債與今生使命',
    gradient: 'from-purple-600 to-fuchsia-600',
  },
  {
    id: 'energyConflict',
    title: '雙曆能量衝突化解建議',
    icon: Sparkles,
    description: '12大衝突場景專屬化解儀式、咒語與行動指南',
    gradient: 'from-champagne to-yellow-500',
  },
  {
    id: 'dualForecast',
    title: '雙流年交會精準運勢',
    icon: Calendar,
    description: '逐月能量曆、關鍵決策窗口、年度轉折點預測',
    gradient: 'from-teal-500 to-cyan-500',
  },
] as const;

export default function PaywallReportCard({
  deepReport,
  isUnlocked: initialUnlocked = false,
  onUnlockChange,
  className,
}: PaywallReportCardProps) {
  const [isUnlocked, setIsUnlocked] = useState(initialUnlocked);
  const [showPlans, setShowPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Sync with parent
  const unlocked = isUnlocked || initialUnlocked;

  const handleUnlock = async (planId: string) => {
    setIsProcessing(true);
    try {
      // Mock payment for testing
      const result = await mockSuccessfulPaymentForTesting(planId);
      if (result.success) {
        await upgradeToPremium(PAYMENT_PLANS.find(p => p.id === planId)?.durationDays || 365);
        setIsUnlocked(true);
        onUnlockChange?.(true);
        setShowPlans(false);
      }
    } catch (error) {
      console.error('Unlock failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getContent = (id: string): string => {
    switch (id) {
      case 'hiddenDestiny': return deepReport.hiddenDestiny;
      case 'energyConflict': return deepReport.energyConflictResolution;
      case 'dualForecast': return deepReport.dualPersonalYearForecast;
      default: return '';
    }
  };

  const getBlurContent = (content: string): string => {
    // Show first 120 chars then blur
    if (content.length <= 120) return content;
    return content.slice(0, 120) + '...';
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-purple-900/30 to-navy/50 border border-purple-500/30">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-champagne/20">
            <Sparkles className="w-6 h-6 text-champagne" />
          </div>
          <div>
            <h3 className="font-semibold text-white">解鎖深度天命報告</h3>
            <p className="text-sm text-champagne/60">三大核心模組 · 專屬您的靈魂藍圖</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unlocked ? (
            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
              <Unlock className="w-3 h-3" />
              已解鎖
            </span>
          ) : (
            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-champagne/20 text-champagne text-sm font-medium">
              <Lock className="w-3 h-3" />
              鎖定中
            </span>
          )}
        </div>
      </div>

      {/* Report Sections */}
      <div className="space-y-3" role="list">
        {REPORT_SECTIONS.map((section, index) => {
          const content = getContent(section.id);
          const Icon = section.icon;
          const isLast = index === REPORT_SECTIONS.length - 1;

          return (
            <article
              key={section.id}
              className={cn(
                'relative group overflow-hidden rounded-2xl border transition-all duration-300',
                unlocked
                  ? 'bg-navy/50 border-champagne/20'
                  : 'bg-navy/30 border-champagne/10'
              )}
              role="listitem"
            >
              {/* Background gradient accent */}
              <div
                className={cn(
                  'absolute left-0 top-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity',
                  `bg-gradient-to-b ${section.gradient}`
                )}
              />

              <div className={cn('p-5 relative', unlocked ? '' : 'pointer-events-none')}>
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={cn(
                    'flex-shrink-0 p-2 rounded-xl',
                    `bg-gradient-to-br ${section.gradient}`,
                    unlocked ? 'opacity-100' : 'opacity-50'
                  )}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h4 className={cn('font-medium text-white mb-1', unlocked ? '' : 'line-clamp-1')}>
                      {section.title}
                      {!unlocked && (
                        <Lock className="w-4 h-4 inline-block ml-2 text-champagne/40" aria-hidden="true" />
                      )}
                    </h4>
                    <p className={cn('text-sm text-champagne/60 mb-3', unlocked ? '' : 'line-clamp-1')}>
                      {section.description}
                    </p>

                    {/* Content Preview */}
                    <div className={cn(
                      'p-3 rounded-lg bg-navy/40 border border-champagne/10 text-sm leading-relaxed',
                      unlocked ? 'text-champagne/90' : 'text-champagne/50'
                    )}>
                      {unlocked ? (
                        <div
                          className="prose prose-invert max-w-none text-sm"
                          dangerouslySetInnerHTML={{ __html: content }}
                        />
                      ) : (
                        <>
                          <div className="relative">
                            <p className="blur-sm select-none" dangerouslySetInnerHTML={{ __html: getBlurContent(content) }} />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy/40 to-transparent pointer-events-none" />
                          </div>
                          <p className="text-center text-champagne/40 text-xs mt-2">
                            🔒 升級會員查看完整內容
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Expand/Collapse for unlocked */}
                  {unlocked && content.length > 500 && (
                    <button
                      className="flex-shrink-0 p-1 text-champagne/50 hover:text-champagne transition-colors"
                      aria-label="展開/收合"
                    >
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              {!isLast && (
                <div className="absolute left-12 right-4 bottom-0 border-t border-champagne/10" />
              )}
            </article>
          );
        })}
      </div>

      {/* Unlock CTA - Only show when locked */}
      {!unlocked && (
        <div className="space-y-4 animate-slide-up">
          {/* Benefit highlights */}
          <div className="grid sm:grid-cols-3 gap-3">
            {REPORT_SECTIONS.map((section, i) => (
              <div key={section.id} className="p-3 rounded-xl bg-navy/50 border border-champagne/10 text-center">
                <section.icon className="w-5 h-5 mx-auto mb-1" style={{ opacity: 0.6 }} />
                <p className="text-xs text-champagne/70">{section.title}</p>
              </div>
            ))}
          </div>

          {/* Pricing Plans */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-champagne">選擇方案</span>
              <button
                onClick={() => setShowPlans(!showPlans)}
                className="flex items-center gap-1 text-sm text-champagne/60 hover:text-champagne transition-colors"
              >
                {showPlans ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {showPlans && (
              <div className="grid sm:grid-cols-3 gap-3" role="radiogroup" aria-label="選擇訂閱方案">
                {PAYMENT_PLANS.map(plan => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    role="radio"
                    aria-checked={selectedPlan === plan.id}
                    className={cn(
                      'relative p-4 rounded-xl border-2 transition-all duration-200 text-left',
                      selectedPlan === plan.id
                        ? 'border-champagne bg-champagne/10 bg-gradient-to-br from-champagne/5 to-transparent'
                        : 'border-champagne/20 hover:border-champagne/40 hover:bg-navy/50'
                    )}
                  >
                    {plan.popular && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-champagne text-navy text-xs font-bold">
                        最熱門
                      </div>
                    )}
                    <div className="font-semibold text-white">{plan.name}</div>
                    <div className="text-2xl font-bold font-mono text-champagne mt-1">
                      {formatPrice(plan.price)}
                    </div>
                    <div className="text-xs text-champagne/50 mt-1">{plan.description}</div>
                    <ul className="mt-3 space-y-1.5">
                      {plan.features.map((feature, fi) => (
                        <li key={fi} className="flex items-center gap-1.5 text-xs text-champagne/70">
                          <span className="w-1.5 h-1.5 rounded-full bg-champagne/50 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </button>
                ))}
              </div>
            )}

            {/* Unlock Button */}
            <button
              onClick={() => handleUnlock(selectedPlan)}
              disabled={isProcessing}
              className={cn(
                'w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden',
                isProcessing
                  ? 'bg-champagne/20 text-champagne/40 cursor-not-allowed'
                  : 'bg-gradient-to-r from-champagne to-yellow-600 text-navy hover:from-yellow-500 hover:to-champagne shadow-lg shadow-champagne/30'
              )}
            >
              {isProcessing ? (
                <>
                  <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  處理中...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  立即解鎖 {PAYMENT_PLANS.find(p => p.id === selectedPlan)?.name} — {formatPrice(PAYMENT_PLANS.find(p => p.id === selectedPlan)?.price || 0)}
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-300" />
                </>
              )}
            </button>

            {/* Test unlock hint */}
            <p className="text-center text-xs text-champagne/30">
              🧪 開發測試：點擊上方按鈕即可模擬解鎖（無實際扣款）
            </p>
          </div>
        </div>
      )}

      {/* Unlocked content actions */}
      {unlocked && (
        <div className="flex gap-3 pt-2 border-t border-champagne/20">
          <button
            className="flex-1 py-2 px-4 rounded-lg bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
          >
            <Eye className="w-4 h-4" />
            查看完整報告
          </button>
          <button
            className="flex-1 py-2 px-4 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-500 hover:to-purple-600 transition-all flex items-center justify-center gap-2 text-sm font-medium shadow-lg shadow-purple-500/30"
          >
            <Gift className="w-4 h-4" />
            送給好友測試
          </button>
        </div>
      )}
    </div>
  );
}