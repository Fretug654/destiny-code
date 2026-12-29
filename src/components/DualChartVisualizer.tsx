'use client';

import { useMemo, type ReactNode } from 'react';
import { Sun, Moon, Circle, HelpCircle, Copy, Share2, ImageDown } from 'lucide-react';
import { DualChartResult, NumerologyChart } from '@/utils/destinyCalculator';
import { cn } from '@/lib/utils';
import { getContrastLevel, getContrastLevelLabelFromIndex, NUMBER_READINGS, ReadingNumber, GRID_MEANINGS, GRID_INTRO, type ContrastReading } from '@/lib/readings';
import CharacterPortrait from '@/components/CharacterPortrait';

interface DualChartVisualizerProps {
  result: DualChartResult;
  onCopyShare?: (text: string) => void;
  onShare?: (text: string) => void;
  onOpenShareCard?: () => void;
  afterCharacterCards?: ReactNode;
}

const GRID_POSITIONS = [
  { num: 4, label: '謀略', row: 0, col: 0 },
  { num: 9, label: '理想', row: 0, col: 1 },
  { num: 2, label: '合作', row: 0, col: 2 },
  { num: 3, label: '表達', row: 1, col: 0 },
  { num: 5, label: '核心', row: 1, col: 1 },
  { num: 7, label: '智慧', row: 1, col: 2 },
  { num: 8, label: '權威', row: 2, col: 0 },
  { num: 1, label: '開創', row: 2, col: 1 },
  { num: 6, label: '責任', row: 2, col: 2 },
];

const LIFE_PATH_COLORS: Record<number, string> = {
  1: 'from-red-500 to-red-600',
  2: 'from-orange-500 to-orange-600',
  3: 'from-yellow-400 to-yellow-500',
  4: 'from-green-500 to-green-600',
  5: 'from-teal-500 to-teal-600',
  6: 'from-blue-500 to-blue-600',
  7: 'from-indigo-500 to-indigo-600',
  8: 'from-purple-500 to-purple-600',
  9: 'from-pink-500 to-pink-600',
  11: 'from-fuchsia-500 to-purple-600',
  22: 'from-emerald-500 to-teal-600',
  33: 'from-rose-500 to-fuchsia-600',
};

function getLifePathColor(num: number): string {
  return LIFE_PATH_COLORS[num] || 'from-gray-500 to-gray-600';
}

function LifePathBadge({ number, label, size = 'md' }: { number: number; label: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };
  const numSizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div className={cn(
        'rounded-2xl font-bold text-white shadow-lg',
        'bg-gradient-to-br',
        getLifePathColor(number),
        sizeClasses[size]
      )}>
        <span className={cn(numSizeClasses[size])}>{number}</span>
        {number === 11 || number === 22 || number === 33 ? (
          <span className="text-[0.6em] opacity-90 ml-0.5">大師數</span>
        ) : null}
      </div>
      <span className="text-xs text-champagne/70 whitespace-nowrap">{label}</span>
    </div>
  );
}

function NumerologyGrid({ chart, title, accentColor }: { chart: NumerologyChart; title: string; accentColor: string }) {
  const connections = useMemo(() => chart.grid3x3.flat().filter(n => n > 0).length, [chart.grid3x3]);
  const totalCount = useMemo(() => chart.grid3x3.flat().reduce((a, b) => a + b, 0), [chart.grid3x3]);

  return (
    <div className="bg-navy/50 rounded-2xl p-5 border border-champagne/10">
      <h4 className={cn('font-medium mb-4 flex items-center gap-2', `text-${accentColor}`)}>
        {title === '陽曆' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        {title} 九宮格
      </h4>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-1 mb-4">
        {GRID_POSITIONS.map(pos => {
          const count = chart.grid3x3[pos.row][pos.col];
          const isCenter = pos.num === 5;
          return (
            <div
              key={pos.num}
              className={cn(
                'relative aspect-square rounded-xl flex flex-col items-center justify-center p-2 transition-all duration-300',
                count > 0
                  ? `bg-gradient-to-br ${accentColor === 'champagne' ? 'from-champagne/20 to-champagne/5' : 'from-purple-500/20 to-purple-500/5'} border-2 border-${accentColor === 'champagne' ? 'champagne/40' : 'purple-500/40'}`
                  : 'bg-navy/30 border border-champagne/10'
              )}
              style={{ '--accent': accentColor } as React.CSSProperties}
            >
              <span className="text-[10px] text-champagne/75 font-medium">{pos.label}</span>
              <span className={cn(
                'font-mono font-bold',
                count > 0 ? `text-${accentColor === 'champagne' ? 'champagne' : 'purple-400'} text-2xl` : 'text-champagne/70 text-lg'
              )}>
                {pos.num}
              </span>
              {count > 0 && (
                <div className="flex gap-0.5 mt-1">
                  {Array.from({ length: Math.min(count, 5) }, (_, i) => (
                    <span key={i} className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      accentColor === 'champagne' ? 'bg-champagne' : 'bg-purple-400'
                    )} />
                  ))}
                  {count > 5 && (
                    <span className={cn('text-[8px] font-bold', accentColor === 'champagne' ? 'text-champagne' : 'text-purple-400')}>
                      +{count - 5}
                    </span>
                  )}
                </div>
              )}
              {isCenter && count > 0 && (
                <div className="absolute inset-0 rounded-xl border-2 border-champagne/50 animate-pulse" />
              )}
            </div>
          );
        })}
      </div>

      {/* Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-champagne/75 border-t border-champagne/10 pt-3">
        <span>連線位置：{connections}/9</span>
        <span>總能量點：{totalCount}</span>
        <span className={cn('font-medium px-2 py-0.5 rounded', connections >= 7 ? 'text-emerald-400 bg-emerald-400/10' : connections >= 5 ? 'text-champagne bg-champagne/10' : 'text-orange-400 bg-orange-400/10')}>
          {connections >= 7 ? '暢通' : connections >= 5 ? '良好' : '待開發'}
        </span>
      </div>
    </div>
  );
}

function TalentNumberRow({ chart, label }: { chart: NumerologyChart; label: string }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-navy/30 rounded-xl border border-champagne/10">
      <span className="text-sm text-champagne/75 w-20">{label}</span>
      <div className="flex gap-2">
        {chart.talentNumbers.map((num, idx) => (
          <div key={idx} className="flex flex-col items-center gap-0.5">
            <div className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-lg shadow',
              'bg-gradient-to-br',
              getLifePathColor(num)
            )}>
              {num}
            </div>
            <span className="text-[10px] text-champagne/75">
              {['年', '月', '日'][idx]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LifePathPersonality({ number, accentColor }: { number: number; accentColor: 'champagne' | 'purple' }) {
  const reading = NUMBER_READINGS[number as ReadingNumber];
  if (!reading || reading.draft) return null;

  return (
    <div className="p-4 rounded-xl border border-champagne/10 bg-navy/30">
      <h5 className={cn('font-medium mb-3 flex items-center gap-2', `text-${accentColor}`)}>
        <span className="text-lg">{reading.title}</span>
        <span className="text-xs font-normal text-champagne/75">({reading.keywords.join('、')})</span>
      </h5>
      <div className="grid md:grid-cols-2 gap-4 text-sm text-champagne/80 leading-relaxed">
        <div>
          <p className="font-medium text-champagne/75 mb-1">外在表現（陽）</p>
          <p>{reading.outer}</p>
        </div>
        <div>
          <p className="font-medium text-champagne/75 mb-1">內在渴望（陰）</p>
          <p>{reading.inner}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-champagne/75 italic border-t border-champagne/10 pt-3">
        ⚡ 核心課題：{reading.innerLesson}
      </p>
    </div>
  );
}

function GridExplanation({ solarChart, lunarChart }: { solarChart: NumerologyChart; lunarChart: NumerologyChart }) {
  const gridPositions = [
    { num: 4, label: '謀略', row: 0, col: 0 },
    { num: 9, label: '理想', row: 0, col: 1 },
    { num: 2, label: '合作', row: 0, col: 2 },
    { num: 3, label: '表達', row: 1, col: 0 },
    { num: 5, label: '核心', row: 1, col: 1 },
    { num: 7, label: '智慧', row: 1, col: 2 },
    { num: 8, label: '權威', row: 2, col: 0 },
    { num: 1, label: '開創', row: 2, col: 1 },
    { num: 6, label: '責任', row: 2, col: 2 },
  ];

  function getGridGradientColor(num: number): string {
    const colorStr = LIFE_PATH_COLORS[num];
    if (!colorStr) return 'linear-gradient(135deg, #666, #666)';
    const clean = colorStr.replace('from-', '').replace(' to-', ', ');
    return `linear-gradient(135deg, ${clean})`;
  }

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-navy/50 border border-champagne/20">
        <h4 className="font-medium text-champagne mb-4 flex items-center gap-2">
          <span className="text-lg">📐</span>
          九宮格詳細解讀
        </h4>
        <p className="text-sm text-champagne/75 mb-4">{GRID_INTRO}</p>

        <div className="space-y-3">
          {gridPositions.map(pos => {
            const solarCount = solarChart.grid3x3[pos.row][pos.col];
            const lunarCount = lunarChart.grid3x3[pos.row][pos.col];
            const totalCount = solarCount + lunarCount;
            const meaning = GRID_MEANINGS[pos.num as keyof typeof GRID_MEANINGS];

            if (!meaning || meaning.draft) return null;

            // Determine which text to show based on total count
            let displayText = '';
            let displayLabel = '';
            if (totalCount === 0) {
              displayText = meaning.missing;
              displayLabel = '缺失';
            } else if (totalCount === 1) {
              displayText = meaning.once;
              displayLabel = '出現 1 次';
            } else {
              displayText = meaning.multiple;
              displayLabel = `出現 ${totalCount} 次`;
            }

            return (
              <div key={pos.num} className="p-4 rounded-lg bg-navy/30 border border-champagne/10">
                <div className="flex flex-wrap items-center gap-3 mb-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                       style={{ background: getGridGradientColor(pos.num) }}>
                    {pos.num}
                  </div>
                  <div className="flex-1">
                    <h5 className="font-medium text-champagne flex items-center gap-2">
                      <span>{meaning.label}</span>
                      <span className="text-xs text-champagne/75 font-normal">({pos.label})</span>
                    </h5>
                    <p className="text-xs text-champagne/75">{meaning.meaning}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-champagne/10 text-champagne">
                      陽:{solarCount} 陰:{lunarCount}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-500/10 text-purple-400">
                      總計:{totalCount}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-navy/50 text-champagne/75">
                      {displayLabel}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-champagne/80 leading-relaxed pl-11">{displayText}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ContrastReadingDisplay({ reading }: { reading: ContrastReading }) {
  const levelColorMap = {
    high: 'bg-red-500/20 text-red-400 border-red-500/30',
    medium: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    mild: 'bg-champagne/20 text-champagne border-champagne/30',
    low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/10',
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-900/30 to-navy/50 border border-purple-500/20">
        <h3 className="text-lg font-semibold text-champagne mb-4 flex items-center gap-2">
          <span className="text-lg">⚡</span>
          內外反差深度解讀
        </h3>

        {/* Level Badge & Summary */}
        <div className="mb-4">
          <span className={cn('px-3 py-1 rounded-full font-medium text-sm', levelColorMap[reading.level])}>
            {reading.levelLabel}
          </span>
          <p className="mt-3 text-champagne/80 leading-relaxed">{reading.summary}</p>
        </div>

        {/* Golden Quote */}
        {reading.quote && (
          <div className="p-4 rounded-xl bg-navy/30 border-l-4 border-champagne/50">
            <p className="text-champagne/90 italic text-center">「{reading.quote}」</p>
          </div>
        )}

        {/* Rarity Note */}
        {reading.rarityNote && (
          <p className="text-xs text-champagne/75 text-center">
            💡 {reading.rarityNote}
          </p>
        )}
      </div>

      {/* Three Pillars */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { icon: '💕', title: '愛與關係', content: reading.love },
          { icon: '💼', title: '事業與使命', content: reading.work },
          { icon: '🤝', title: '社交與人際', content: reading.social },
        ].map((pillar, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-navy/30 border border-champagne/10">
            <h4 className="font-medium text-champagne mb-2 flex items-center gap-2">
              <span className="text-lg">{pillar.icon}</span>
              {pillar.title}
            </h4>
            <p className="text-sm text-champagne/80 leading-relaxed">{pillar.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DualChartVisualizer({ result, onCopyShare, onShare, onOpenShareCard, afterCharacterCards }: DualChartVisualizerProps) {
  const { solar, lunar, contrastIndex, contrastInsight, shareableText, contrastReading } = result;

  const handleCopy = async () => {
    if (onCopyShare) {
      onCopyShare(shareableText);
    } else {
      await navigator.clipboard.writeText(shareableText);
    }
  };

  const handleShare = async () => {
    if (onShare) {
      onShare(shareableText);
    } else if (navigator.share) {
      try {
        await navigator.share({
          title: '天命密碼測試結果',
          text: shareableText,
        });
      } catch {
        handleCopy();
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-full min-w-0">
      <p className="text-center text-sm text-champagne/75">
        僅供娛樂與自我探索參考，不構成專業建議。
      </p>
      {/* Contrast Index Meter */}
      <div className="relative p-6 rounded-2xl bg-gradient-to-br from-purple-900/40 to-navy/50 border border-purple-500/30 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent" />

        <h3 className="text-lg font-semibold text-champagne mb-4 flex items-center gap-2 relative z-10">
          <Circle className="w-5 h-5" />
          內外反差指數
        </h3>

        {/* Circular Progress */}
        <div className="relative flex justify-center mb-4">
          <svg width="140" height="140" className="transform -rotate-90">
            <circle
              cx="70"
              cy="70"
              r="60"
              fill="none"
              stroke="#1a1f2e"
              strokeWidth="10"
            />
            <circle
              cx="70"
              cy="70"
              r="60"
              fill="none"
              stroke="url(#contrastGradient)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(contrastIndex / 100) * 377} 377`}
              className="transition-all duration-1000 ease-out"
              style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}
            >
              <animate
                attributeName="strokeDasharray"
                from={`0 377`}
                to={`${(contrastIndex / 100) * 377} 377`}
                dur="1s"
                fill="freeze"
              />
            </circle>
            <defs>
              <linearGradient id="contrastGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-4xl font-bold font-mono text-white">{contrastIndex}%</span>
            <span className="text-xs text-champagne/75 mt-1">反差程度</span>
          </div>
        </div>

        {/* Contrast Level Label */}
        <div className="relative z-10 flex items-center justify-center gap-4 text-sm">
          {(() => {
            const level = getContrastLevel(contrastIndex);
            const label = getContrastLevelLabelFromIndex(contrastIndex);
            const emojiMap = { high: '🌗', medium: '☯️', mild: '⚖️', low: '✨' };
            const colorMap = {
              high: 'bg-red-500/20 text-red-400 border border-red-500/30',
              medium: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
              mild: 'bg-champagne/20 text-champagne border border-champagne/30',
              low: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
            };
            return (
              <span className={cn('px-3 py-1 rounded-full font-medium', colorMap[level])}>
                {label} {emojiMap[level]}
              </span>
            );
          })()}
          <HelpCircle className="w-5 h-5 text-champagne/75 cursor-help" aria-label="反差指數越高，代表外在性格與內在天命差異越大，擁有雙重生存智慧" />
        </div>

        {/* Insight */}
        <p className="relative z-10 mt-4 text-center text-champagne/80 text-sm leading-relaxed italic">
          「{contrastInsight}」
        </p>
      </div>

      {/* Contrast Reading Deep Dive */}
      {contrastReading && <ContrastReadingDisplay reading={contrastReading} />}

      {/* Wuxia character portraits — 陽曆 / 陰曆 */}
      <div className="p-5 md:p-6 rounded-2xl bg-navy/50 border border-champagne/15 shadow-ink-vignette">
        <h3 className="text-center text-sm font-medium text-champagne/70 mb-5 tracking-wide">
          江湖命格角色 · 鐵畫狂墨
        </h3>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12">
          <CharacterPortrait lifePathNumber={solar.lifePathNumber} variant="solar" size="lg" />
          <div className="hidden sm:block w-px h-32 bg-gradient-to-b from-transparent via-champagne/30 to-transparent" aria-hidden />
          <CharacterPortrait lifePathNumber={lunar.lifePathNumber} variant="lunar" size="lg" />
        </div>
      </div>

      {afterCharacterCards}

      {/* Dual Charts Side by Side */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Solar Chart */}
        <div className="space-y-4">
          <CharacterPortrait lifePathNumber={solar.lifePathNumber} variant="solar" size="sm" className="md:hidden mx-auto" />
          <LifePathBadge number={solar.lifePathNumber} label="生命路徑數" size="lg" />

          <NumerologyGrid chart={solar} title="陽曆（外在性格/社會面具）" accentColor="champagne" />

          <LifePathPersonality number={solar.lifePathNumber} accentColor="champagne" />

          <div className="space-y-2">
            <TalentNumberRow chart={solar} label="天賦數" />
            <div className="flex items-center gap-3 p-3 bg-navy/30 rounded-xl border border-champagne/10">
              <span className="text-sm text-champagne/75 w-20">本流年</span>
              <LifePathBadge number={solar.personalYear} label="能量" size="sm" />
            </div>
          </div>
        </div>

        {/* Lunar Chart */}
        <div className="space-y-4">
          <CharacterPortrait lifePathNumber={lunar.lifePathNumber} variant="lunar" size="sm" className="md:hidden mx-auto" />
          <LifePathBadge number={lunar.lifePathNumber} label="隱藏天命數" size="lg" />

          <NumerologyGrid chart={lunar} title="陰曆（內在潛意識/天命因果）" accentColor="purple" />

          <LifePathPersonality number={lunar.lifePathNumber} accentColor="purple" />

          <div className="space-y-2">
            <TalentNumberRow chart={lunar} label="隱藏天賦" />
            <div className="flex items-center gap-3 p-3 bg-navy/30 rounded-xl border border-champagne/10">
              <span className="text-sm text-champagne/75 w-20">本流年</span>
              <LifePathBadge number={lunar.personalYear} label="能量" size="sm" />
            </div>
          </div>
        </div>
      </div>

      {/* Nine Grid Explanation */}
      <GridExplanation solarChart={solar} lunarChart={lunar} />

      {/* Social Share Card */}
      <div className="p-4 rounded-xl bg-navy/50 border border-champagne/20">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium text-champagne flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            社交分享卡
          </h4>
        </div>
        <div className="p-4 bg-navy/30 rounded-lg border border-champagne/10 font-mono text-xs text-champagne/80 whitespace-pre-wrap max-h-40 overflow-auto">
          {shareableText}
        </div>
        <p className="mt-2 text-xs text-champagne/80">僅供娛樂與自我探索參考</p>
        <div className="flex gap-3 mt-3">
          <button
            onClick={handleCopy}
            className="flex-1 min-h-11 py-2 px-4 rounded-lg bg-champagne/10 text-champagne border border-champagne/30 hover:bg-champagne/20 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
          >
            <Copy className="w-4 h-4" />
            複製文字
          </button>
          <button
            onClick={handleShare}
            className="flex-1 min-h-11 py-2 px-4 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-500 hover:to-purple-600 transition-all flex items-center justify-center gap-2 text-sm font-medium shadow-lg shadow-purple-500/30"
          >
            <Share2 className="w-4 h-4" />
            系統分享
          </button>
        </div>
        {onOpenShareCard && (
          <button
            onClick={onOpenShareCard}
            className="w-full mt-3 min-h-11 py-2.5 px-4 rounded-lg bg-gradient-to-r from-champagne to-champagne-dark text-navy hover:from-champagne/90 hover:to-champagne-dark/90 transition-all flex items-center justify-center gap-2 text-sm font-medium shadow-lg shadow-champagne/30"
          >
            <ImageDown className="w-4 h-4" />
            下載結果圖
          </button>
        )}
      </div>
    </div>
  );
}