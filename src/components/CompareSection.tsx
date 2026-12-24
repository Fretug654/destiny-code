'use client';

import { useState, useMemo } from 'react';
import { Copy, Check, Heart, Users, Sparkles, AlertTriangle } from 'lucide-react';
import { DualChartResult, BirthData, calculateDualDestiny } from '@/utils/destinyCalculator';
import { compareDualCharts, parseBirthDateParam, CompareResult } from '@/utils/compareCalculator';
import { SITE_URL } from '@/lib/siteUrl';
import { cn } from '@/lib/utils';
import { NUMBER_READINGS, ReadingNumber } from '@/lib/readings';

interface CompareSectionProps {
  personA: DualChartResult;
  personABirth: BirthData;
  initialPartnerDate?: string | null;
}

export default function CompareSection({ personA, personABirth, initialPartnerDate }: CompareSectionProps) {
  const [partnerName, setPartnerName] = useState('');
  const [partnerDate, setPartnerDate] = useState(initialPartnerDate || '');
  const [submittedDate, setSubmittedDate] = useState(initialPartnerDate || '');
  const [copiedKind, setCopiedKind] = useState<'link' | 'result' | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  // Build comparison whenever submittedDate is valid
  const comparison = useMemo<CompareResult | null>(() => {
    const valid = parseBirthDateParam(submittedDate);
    if (!valid) return null;
    try {
      const personB = calculateDualDestiny(new Date(valid + 'T00:00:00'), 12);
      return compareDualCharts(personA, personB);
    } catch {
      return null;
    }
  }, [personA, submittedDate]);

  // Invite link for person A
  const inviteLink = useMemo(() => {
    const mm = String(personABirth.solarMonth).padStart(2, '0');
    const dd = String(personABirth.solarDay).padStart(2, '0');
    const yyyy = personABirth.solarYear;
    return `${SITE_URL}/?a=${yyyy}-${mm}-${dd}`;
  }, [personABirth]);

  const handleCopyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedKind('link');
      setTimeout(() => setCopiedKind(null), 2000);
    } catch {
      // fallback
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError(null);
    const valid = parseBirthDateParam(partnerDate);
    if (!valid) {
      setInputError('請輸入有效的陽曆生日（1900 年至今年）');
      return;
    }
    setSubmittedDate(valid);
  };

  const handleCopyResult = async () => {
    if (!comparison) return;
    const displayName = partnerName || '對方';
    const aOuterTitle = NUMBER_READINGS[personA.solar.lifePathNumber as ReadingNumber]?.title || '';
    const aInnerTitle = NUMBER_READINGS[personA.lunar.lifePathNumber as ReadingNumber]?.title || '';
    const text = `【天命密碼・雙曆對比】
你：陽曆 ${personA.solar.lifePathNumber}（${aOuterTitle}） / 陰曆 ${personA.lunar.lifePathNumber}（${aInnerTitle}） / 反差 ${personA.contrastIndex}%
${displayName}：陽曆 ${comparison.surfaceScore >= 70 ? '合拍' : '互補'} / 陰曆 ${comparison.innerScore >= 70 ? '共振' : '互補'} / 反差落差 ${comparison.contrastGap}%
整體默契：${comparison.overallScore}% ${comparison.levelLabel}
關係金句：${comparison.goldenLine}
邀請連結：${inviteLink}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKind('result');
      setTimeout(() => setCopiedKind(null), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="card-mystic p-6 space-y-5">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-champagne flex items-center gap-2">
          <Users className="w-5 h-5" />
          與朋友／另一半對比
        </h3>
        <p className="text-sm text-champagne/75 mt-1">
          輸入對方的陽曆生日，立即看你們的外在默契與內在共鳴（所有計算皆在本地完成）
        </p>
      </div>

      {/* Top Action: Copy Invite Link */}
      <button
        onClick={handleCopyInviteLink}
        className="w-full min-h-11 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-colors font-medium text-sm"
      >
        <Copy className="w-4 h-4" />
        複製對比邀請連結
        {copiedKind === 'link' && (
          <Check className="w-4 h-4 text-emerald-400 animate-pop" />
        )}
      </button>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs text-champagne/75 mb-1">對方暱稱（選填，如：好友／另一半）</label>
          <input
            type="text"
            value={partnerName}
            onChange={e => setPartnerName(e.target.value)}
            placeholder="好友／另一半"
            className="w-full max-w-full min-w-0 min-h-11 px-4 py-2.5 rounded-xl bg-navy/50 border border-champagne/20 text-white placeholder-champagne/70 focus:border-champagne/50 focus:outline-none transition-colors text-sm"
            maxLength={12}
          />
        </div>
        <div>
          <label className="block text-xs text-champagne/75 mb-1">對方陽曆生日</label>
          <input
            type="date"
            value={partnerDate}
            onChange={e => setPartnerDate(e.target.value)}
            className="w-full max-w-full min-w-0 min-h-11 px-4 py-2.5 rounded-xl bg-navy/50 border border-champagne/20 text-white focus:border-champagne/50 focus:outline-none transition-colors text-sm"
            max={new Date().toISOString().split('T')[0]}
          />
          {inputError && <p className="mt-1 text-xs text-red-400">{inputError}</p>}
        </div>
        <button
          type="submit"
          className="w-full min-h-11 py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-500 hover:to-purple-600 transition-all font-medium text-sm shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          開始對比
        </button>
      </form>

      {/* Comparison Result */}
      {comparison && (
        <div className="space-y-4 pt-2 border-t border-champagne/10">
          {/* Overall Match Score */}
          <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-900/30 to-navy/50 border border-purple-500/20">
            <div className="text-4xl font-bold font-mono text-white mb-1">
              {comparison.overallScore}%
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className={cn(
                'px-3 py-1 rounded-full font-medium text-sm',
                comparison.overallScore >= 80 ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                comparison.overallScore >= 65 ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                comparison.overallScore >= 50 ? 'bg-champagne/20 text-champagne border border-champagne/30' :
                'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              )}>
                {comparison.levelLabel}
              </span>
              <Heart className="w-4 h-4 text-pink-400" />
            </div>
          </div>

          {/* Side-by-side Summary */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-navy/50 border border-champagne/10">
              <h4 className="font-medium text-champagne mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                你
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-champagne/75">陽曆外在數</span>
                  <span className="font-mono font-bold text-white">{personA.solar.lifePathNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-champagne/75">陰曆內在數</span>
                  <span className="font-mono font-bold text-white">{personA.lunar.lifePathNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-champagne/75">反差指數</span>
                  <span className="font-mono font-bold text-white">{personA.contrastIndex}%</span>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-navy/50 border border-purple-500/20">
              <h4 className="font-medium text-purple-400 mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                {partnerName || '對方'}
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-champagne/75">陽曆外在數</span>
                  <span className="font-mono font-bold text-white">
                    {NUMBER_READINGS[personA.solar.lifePathNumber as keyof typeof NUMBER_READINGS]?.title || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-champagne/75">陰曆內在數</span>
                  <span className="font-mono font-bold text-white">
                    {NUMBER_READINGS[personA.lunar.lifePathNumber as keyof typeof NUMBER_READINGS]?.title || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-champagne/75">反差指數</span>
                  <span className="font-mono font-bold text-white">
                    {comparison.contrastGap >= 0 ? '—' : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Metric Progress Bars */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-champagne">陽曆外在默契</span>
                <span className="font-mono text-white">{comparison.surfaceScore}%</span>
              </div>
              <div className="h-2 bg-navy/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-champagne to-champagne-dark rounded-full transition-all duration-1000"
                  style={{ width: `${comparison.surfaceScore}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-purple-400">農曆內在共鳴</span>
                <span className="font-mono text-white">{comparison.innerScore}%</span>
              </div>
              <div className="h-2 bg-navy/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-purple-700 rounded-full transition-all duration-1000"
                  style={{ width: `${comparison.innerScore}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-orange-400">反差落差</span>
                <span className="font-mono text-white">{comparison.contrastGap}%</span>
              </div>
              <div className="h-2 bg-navy/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(100, comparison.contrastGap)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Strengths & Watch-outs */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <h4 className="font-medium text-emerald-400 mb-3 flex items-center gap-2">
                <Check className="w-4 h-4" />
                互補亮點
              </h4>
              <ul className="space-y-2 text-sm text-champagne/80">
                {comparison.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
              <h4 className="font-medium text-orange-400 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                相處提醒
              </h4>
              <ul className="space-y-2 text-sm text-champagne/80">
                {comparison.watchOuts.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-orange-400 mt-0.5">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Golden Line */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-champagne/10 to-purple-500/10 border border-champagne/30">
            <h4 className="font-medium text-champagne mb-2 flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-400" />
              關係金句
            </h4>
            <p className="text-champagne/90 italic text-center">「{comparison.goldenLine}」</p>
          </div>

          {/* Copy Result Button */}
          <button
            onClick={handleCopyResult}
            className="w-full min-h-11 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-colors font-medium text-sm"
          >
            <Copy className="w-4 h-4" />
            複製對比結果
            {copiedKind === 'result' && (
              <Check className="w-4 h-4 text-emerald-400 animate-pop" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}