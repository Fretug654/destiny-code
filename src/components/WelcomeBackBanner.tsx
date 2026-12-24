'use client';

import { useSyncExternalStore } from 'react';
import { Sparkles, ArrowRight, Trash2 } from 'lucide-react';
import { SavedBirth, subscribeSavedBirth, getSavedBirthSnapshot, parseSavedBirth } from '@/lib/savedBirth';

interface WelcomeBackBannerProps {
  onOpen: (saved: SavedBirth) => void;
}

export default function WelcomeBackBanner({ onOpen }: WelcomeBackBannerProps) {
  const subscribe = (callback: () => void) => subscribeSavedBirth(callback);
  const getSnapshot = () => getSavedBirthSnapshot();
  const getServerSnapshot = () => null;

  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const saved = parseSavedBirth(raw);

  if (!saved) return null;

  const formatDate = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  return (
    <div className="p-4 rounded-xl bg-gradient-to-r from-champagne/20 to-purple-500/20 border border-champagne/40 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-champagne/30">
            <Sparkles className="w-5 h-5 text-navy" />
          </div>
          <div>
            <p className="text-champagne font-medium">
              歡迎回來！
            </p>
            <p className="text-sm text-champagne/70">
              一鍵查看今日運勢（{formatDate(saved.year, saved.month, saved.day)}）
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onOpen(saved)}
            className="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-champagne to-champagne-dark text-navy hover:from-champagne/90 hover:to-champagne-dark/90 transition-all font-medium text-sm shadow-lg shadow-champagne/30"
          >
            <ArrowRight className="w-4 h-4" />
            查看運勢
          </button>
          <button
            onClick={() => {
              if (typeof window !== 'undefined') {
                localStorage.removeItem('destiny_code_saved_birth');
                window.dispatchEvent(new CustomEvent('destiny-saved-birth', { detail: null }));
              }
            }}
            className="inline-flex items-center justify-center min-h-11 min-w-11 p-2 rounded-lg bg-navy/50 text-champagne/75 hover:text-champagne hover:bg-champagne/10 transition-colors"
            aria-label="清除記住的生日"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}