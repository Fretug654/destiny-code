'use client';

import { useState, useSyncExternalStore, useEffect } from 'react';
import { Calendar, Clock, Loader2, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';
import type { BirthData } from '@/utils/destinyCalculator';
import {
  getSavedBirthSnapshot,
  parseSavedBirth,
  subscribeSavedBirth,
} from '@/lib/savedBirth';

export type BirthSubmitPayload = {
  solarDate: Date;
  birthHour?: number;
};

interface BirthInputFormProps {
  onSubmit: (data: BirthSubmitPayload) => void;
  isLoading?: boolean;
}

const emptySubscribe = () => () => {};

function formatSavedDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function todayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function BirthInputForm({ onSubmit, isLoading = false }: BirthInputFormProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const savedRaw = useSyncExternalStore(subscribeSavedBirth, getSavedBirthSnapshot, () => null);
  const saved = mounted ? parseSavedBirth(savedRaw) : null;
  const maxDate = mounted ? todayIsoDate() : undefined;

  const [draftDate, setDraftDate] = useState<string | null>(null);
  const [draftHour, setDraftHour] = useState<string | null>(null);
  const [hourOpen, setHourOpen] = useState(false);
  const [lunarPreview, setLunarPreview] = useState<BirthData | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showHourHint, setShowHourHint] = useState(false);

  const solarDate = draftDate ?? (saved ? formatSavedDate(saved.year, saved.month, saved.day) : '');
  const birthHour = draftHour ?? (saved?.hour !== undefined ? String(saved.hour).padStart(2, '0') : '');
  const showHourFields = hourOpen || Boolean(saved?.hour !== undefined && draftHour === null);

  useEffect(() => {
    if (!mounted || !solarDate) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        setIsConverting(true);
        try {
          const { convertSolarToLunar } = await import('@/utils/destinyCalculator');
          if (cancelled) return;
          const date = new Date(solarDate + 'T00:00:00');
          const hour = birthHour ? parseInt(birthHour, 10) : undefined;
          const birthData = convertSolarToLunar(date, hour);
          setLunarPreview(birthData);
          setErrors(prev => ({ ...prev, date: '', hour: '' }));
        } catch {
          if (cancelled) return;
          setLunarPreview(null);
          setErrors(prev => ({ ...prev, date: '日期轉換失敗，請重試' }));
        } finally {
          if (!cancelled) setIsConverting(false);
        }
      })();
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mounted, solarDate, birthHour]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!solarDate) {
      newErrors.date = '請選擇你的陽曆生日';
    } else {
      const selected = new Date(solarDate + 'T00:00:00');
      const now = new Date();
      if (selected > now) {
        newErrors.date = '出生日期不能是未來';
      }
      if (selected.getFullYear() < 1900) {
        newErrors.date = '請選擇 1900 年之後的日期';
      }
    }

    if (birthHour && (parseInt(birthHour, 10) < 0 || parseInt(birthHour, 10) > 23)) {
      newErrors.hour = '時辰請輸入 0-23';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const hour = birthHour ? parseInt(birthHour, 10) : undefined;
      const date = new Date(solarDate + 'T00:00:00');
      onSubmit({
        solarDate: date,
        birthHour: hour,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '提交失敗，請重試';
      setErrors(prev => ({ ...prev, submit: msg }));
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setDraftDate(value);
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 2) {
      const next = value;
      setDraftHour(next);
    }
  };

  const formatLunarDate = (data: BirthData): string => {
    const leap = data.isLeapMonth ? ' (閏月)' : '';
    return `農曆 ${data.lunarYear} 年 ${data.lunarMonth} 月 ${data.lunarDay} 日${leap}`;
  };

  const getZodiac = (year: number): string => {
    const zodiacs = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
    return zodiacs[(year - 1900) % 12];
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 md:space-y-6 w-full max-w-md mx-auto min-w-0" noValidate>
      <div className="space-y-2">
        <label htmlFor="solarDate" className="block text-sm font-medium text-champagne/80 flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          陽曆生日（新曆/公曆）
        </label>
        <div className="relative">
          <div
            className={`w-full max-w-full min-w-0 px-4 py-3 min-h-11 rounded-xl border transition-all duration-200 bg-navy/50 flex items-center
              ${errors.date ? 'border-red-500' : 'border-champagne/30'}
              ${solarDate ? 'text-white' : 'text-champagne/70'}
            `}
            aria-hidden="true"
          >
            {solarDate
              ? `${solarDate.slice(0, 4)} 年 ${Number(solarDate.slice(5, 7))} 月 ${Number(solarDate.slice(8, 10))} 日`
              : '請選擇你的陽曆生日'}
          </div>
          <input
            id="solarDate"
            type="date"
            value={solarDate}
            onChange={handleDateChange}
            disabled={isLoading}
            required
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            max={maxDate}
            min="1900-01-01"
            aria-invalid={errors.date ? 'true' : 'false'}
            aria-describedby={errors.date ? 'date-error' : 'solar-date-lunar-note'}
            aria-required="true"
            aria-label="請選擇你的陽曆生日"
          />
          {isConverting && (
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-champagne/75 z-10">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          )}
          {!isConverting && lunarPreview && solarDate && (
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 z-10">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
            </div>
          )}
        </div>
        {errors.date ? (
          <p id="date-error" className="text-sm text-red-400 flex items-center gap-1" role="alert">
            <AlertCircle className="w-3 h-3" />
            {errors.date}
          </p>
        ) : (
          <p id="solar-date-lunar-note" className="text-xs text-champagne/80 leading-relaxed">
            國曆自動轉農曆計算，無需自行換算
          </p>
        )}
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setHourOpen((open) => !open)}
          className="w-full min-h-11 px-4 py-2 rounded-xl border border-champagne/30 bg-navy/40 text-sm text-champagne/85 hover:bg-champagne/10 transition-colors flex items-center justify-between gap-2"
          aria-expanded={showHourFields}
          aria-controls="birth-hour-fields"
        >
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            知道出生時辰？（選填）
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showHourFields ? 'rotate-180' : ''}`} />
        </button>

        {showHourFields && (
          <div id="birth-hour-fields" className="space-y-2">
            <label htmlFor="birthHour" className="block text-sm font-medium text-champagne/80">
              出生時辰 <span className="text-xs text-champagne/75">（選填，影響子時換日）</span>
            </label>
            <div className="relative">
              <input
                id="birthHour"
                type="text"
                inputMode="numeric"
                value={birthHour}
                onChange={handleHourChange}
                onFocus={() => setShowHourHint(true)}
                onBlur={() => setTimeout(() => setShowHourHint(false), 200)}
                disabled={isLoading}
                maxLength={2}
                placeholder="HH (0-23)"
                className={`w-full max-w-full min-w-0 px-4 py-3 min-h-11 rounded-xl border transition-all duration-200 bg-navy/50 text-white placeholder-champagne/70 text-center text-lg tracking-widest
                  ${errors.hour ? 'border-red-500 focus:ring-red-500' : 'border-champagne/30 focus:border-champagne focus:ring-champagne'}
                `}
                aria-invalid={errors.hour ? 'true' : 'false'}
                aria-describedby={errors.hour ? 'hour-error' : 'hour-hint'}
              />
            </div>
            {errors.hour && (
              <p id="hour-error" className="text-sm text-red-400 flex items-center gap-1" role="alert">
                <AlertCircle className="w-3 h-3" />
                {errors.hour}
              </p>
            )}

            {showHourHint && (
              <div id="hour-hint" className="mt-2 px-3 py-2 max-w-full bg-navy/95 border border-champagne/30 rounded-lg text-xs text-champagne/80 whitespace-normal shadow-xl animate-fade-in">
                子時 23:00-23:59 屬於次日，會自動換日計算農曆
              </div>
            )}

            <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label="常用時辰快速選擇">
              {['00', '06', '12', '18', '23'].map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => {
                    setDraftHour(h);
                    setHourOpen(true);
                  }}
                  disabled={isLoading}
                  className={`inline-flex items-center justify-center min-h-11 min-w-11 px-3 py-2 rounded-full text-xs font-medium transition-all duration-200
                    ${birthHour === h
                      ? 'bg-champagne text-navy'
                      : 'bg-navy/50 border border-champagne/30 text-champagne/70 hover:bg-champagne/10'
                    }
                  `}
                >
                  {h}時
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full min-h-12 py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden shadow-lg shadow-champagne/20
          ${isLoading
            ? 'bg-champagne/20 text-champagne/75 cursor-not-allowed'
            : 'bg-gradient-to-r from-champagne to-yellow-600 text-navy hover:from-yellow-500 hover:to-champagne shadow-lg shadow-champagne/30'
          }
        `}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            解碼中...
          </>
        ) : (
          <span className="relative z-10">測出我的雙曆反差</span>
        )}
      </button>

      {lunarPreview && solarDate && (
        <div className="relative p-3 md:p-4 rounded-xl bg-gradient-to-r from-purple-900/30 to-purple-900/10 border border-purple-500/30 animate-slide-up">
          <div className="flex items-center gap-2 text-champagne mb-1 md:mb-2">
            <Calendar className="w-5 h-5" />
            <span className="font-medium">自動換算農曆</span>
          </div>
          <p className="text-base md:text-lg font-mono text-white">{formatLunarDate(lunarPreview)}</p>
          <p className="text-sm text-champagne/70 mt-1">
            陽曆 {lunarPreview.solarYear} 年 {lunarPreview.solarMonth} 月 {lunarPreview.solarDay} 日
            {lunarPreview.birthHour !== undefined && ` ${lunarPreview.birthHour} 時`}
            {lunarPreview.birthHour !== undefined && lunarPreview.birthHour >= 23 && '（子時已自動換日）'}
            · 生肖 {getZodiac(lunarPreview.lunarYear)}
          </p>
        </div>
      )}

      <p className="text-center text-xs text-champagne/75">
        僅需陽曆生日，農曆自動換算 · 不收集個資 · 本地計算
      </p>
    </form>
  );
}
