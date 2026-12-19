'use client';

import { useState, useSyncExternalStore } from 'react';
import { Calendar, Bell, Save, Trash2, Info, Check } from 'lucide-react';
import { BirthData } from '@/utils/destinyCalculator';
import { buildBirthdayIcs, buildMonthlyIcs, downloadIcs } from '@/lib/calendarReminder';
import { saveBirth, clearBirth, subscribeSavedBirth, getSavedBirthSnapshot, parseSavedBirth } from '@/lib/savedBirth';
import { cn } from '@/lib/utils';

interface ReturnToolsSectionProps {
  birthData: BirthData;
}

export default function ReturnToolsSection({ birthData }: ReturnToolsSectionProps) {
  const [copiedKind, setCopiedKind] = useState<'birthday' | 'monthly' | null>(null);
  const [savedBirth, setSavedBirth] = useState<{ year: number; month: number; day: number; hour?: number } | null>(null);

  // Subscribe to saved birth changes via useSyncExternalStore
  const subscribe = (callback: () => void) => subscribeSavedBirth(callback);
  const getSnapshot = () => getSavedBirthSnapshot();
  const getServerSnapshot = () => null;

  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const parsed = parseSavedBirth(raw);

  // Sync local state with parsed
  if (parsed !== savedBirth) {
    setSavedBirth(parsed);
  }

  const handleBirthdayIcs = () => {
    const now = new Date();
    const ics = buildBirthdayIcs(birthData.solarMonth, birthData.solarDay, now);
    downloadIcs(ics, `destiny-birthday-${birthData.solarYear}-${String(birthData.solarMonth).padStart(2, '0')}-${String(birthData.solarDay).padStart(2, '0')}.ics`);
    setCopiedKind('birthday');
    setTimeout(() => setCopiedKind(null), 2000);
  };

  const handleMonthlyIcs = () => {
    const now = new Date();
    const ics = buildMonthlyIcs(now);
    downloadIcs(ics, `destiny-monthly-reminder.ics`);
    setCopiedKind('monthly');
    setTimeout(() => setCopiedKind(null), 2000);
  };

  const handleSaveBirth = () => {
    saveBirth({
      year: birthData.solarYear,
      month: birthData.solarMonth,
      day: birthData.solarDay,
      hour: birthData.birthHour,
    });
  };

  const handleClearBirth = () => {
    clearBirth();
  };

  const formatDate = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  return (
    <div className="card-mystic p-6 space-y-5">
      <h3 className="text-lg font-semibold text-champagne flex items-center gap-2">
        <Calendar className="w-5 h-5" />
        下次再來看運勢
      </h3>

      {/* Calendar Reminders */}
      <div className="space-y-3">
        <button
          onClick={handleBirthdayIcs}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy/50 text-champagne border border-champagne/30 hover:bg-champagne/10 transition-colors font-medium text-sm',
            copiedKind === 'birthday' && 'border-emerald-400 bg-emerald-500/10'
          )}
        >
          <Calendar className="w-4 h-4" />
          加入下次生日提醒 (.ics)
          {copiedKind === 'birthday' && <Check className="w-4 h-4 text-emerald-400" />}
        </button>
        <button
          onClick={handleMonthlyIcs}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy/50 text-purple-400 border border-purple-500/30 hover:bg-purple-500/10 transition-colors font-medium text-sm',
            copiedKind === 'monthly' && 'border-emerald-400 bg-emerald-500/10'
          )}
        >
          <Bell className="w-4 h-4" />
          加入每月 1 號運勢提醒 (.ics)
          {copiedKind === 'monthly' && <Check className="w-4 h-4 text-emerald-400" />}
        </button>
      </div>

      <div className="pt-4 border-t border-champagne/10" />

      {/* Saved Birth Toggle */}
      <div className="space-y-3">
        {savedBirth ? (
          <>
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <p className="text-emerald-400 text-sm flex items-center gap-2">
                <Save className="w-4 h-4" />
                已記住生日：<strong>{formatDate(savedBirth.year, savedBirth.month, savedBirth.day)}</strong>
                {savedBirth.hour !== undefined && ` · ${savedBirth.hour} 時`}
              </p>
            </div>
            <button
              onClick={handleClearBirth}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy/50 text-orange-400 border border-orange-500/30 hover:bg-orange-500/10 transition-colors font-medium text-sm"
            >
              <Trash2 className="w-4 h-4" />
              清除記住的生日
            </button>
          </>
        ) : (
          <button
            onClick={handleSaveBirth}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-champagne/20 to-purple-500/20 text-champagne border border-champagne/30 hover:from-champagne/30 hover:to-purple-500/30 transition-colors font-medium text-sm"
          >
            <Save className="w-4 h-4" />
            記住我的生日（僅存本機）
          </button>
        )}
        <p className="text-xs text-champagne/40 text-center">
          <Info className="w-3 h-3 inline-block align-middle mr-1" />
          只存在你的瀏覽器，不會上傳
        </p>
      </div>
    </div>
  );
}