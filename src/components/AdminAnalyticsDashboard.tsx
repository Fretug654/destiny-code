'use client';

import { useState, type FormEvent } from 'react';

type CountPair = { events: number; sessions: number };

type Summary = {
  totals: { events: number; unique_sessions: number };
  age_brackets: Array<{ age_bracket: string; events: number; sessions: number }>;
  utm: {
    sources: Array<{ value: string; events: number; sessions: number }>;
    mediums: Array<{ value: string; events: number; sessions: number }>;
    campaigns: Array<{ value: string; events: number; sessions: number }>;
  };
  funnel: Record<string, CountPair>;
  habits: {
    sections_viewed: Array<{ section: string; events: number; sessions: number }>;
    tarot_used: CountPair;
    yearly_forecast_used: CountPair;
    share_clicked: CountPair;
  };
};

const FUNNEL_LABELS: Record<string, string> = {
  page_view: '頁面瀏覽',
  calculation_completed: '完成測算',
  share_clicked: '點擊分享',
  paywall_viewed: '看到付費牆',
  checkout_started: '開始結帳',
  purchase_completed: '完成購買',
};

const AGE_LABELS: Record<string, string> = {
  unknown: '尚未測算',
  '<18': '未滿 18 歲',
  '18-24': '18–24 歲',
  '25-34': '25–34 歲',
  '35-44': '35–44 歲',
  '45-54': '45–54 歲',
  '55+': '55 歲以上',
};

const SECTION_LABELS: Record<string, string> = {
  dual_chart: '雙曆命盤',
  fortune: '雙曆運勢',
  tarot: '每日塔羅',
  yearly_forecast: '個人流年',
  compare: '朋友對比',
  return_tools: '回訪工具',
  paywall: '深度報告',
  '(unknown)': '未標示區塊',
};

function labelOrRaw(map: Record<string, string>, value: string): string {
  return map[value] ?? value;
}

function labelUtm(value: string): string {
  if (value === '(direct)') return '直接造訪';
  if (value === '(none)') return '無';
  return value;
}

function CountTable({
  title,
  rows,
  keyLabel,
}: {
  title: string;
  rows: Array<{ key: string; events: number; sessions: number }>;
  keyLabel: string;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-champagne">{title}</h2>
      <div className="overflow-x-auto rounded-xl border border-champagne/20">
        <table className="min-w-full text-sm">
          <thead className="bg-navy/60 text-champagne/80">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{keyLabel}</th>
              <th className="px-3 py-2 text-right font-medium">事件數</th>
              <th className="px-3 py-2 text-right font-medium">工作階段</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-3 py-3 text-champagne/70" colSpan={3}>
                  目前還沒有資料
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.key} className="border-t border-champagne/10">
                  <td className="px-3 py-2 text-white">{row.key}</td>
                  <td className="px-3 py-2 text-right font-mono text-champagne">{row.events}</td>
                  <td className="px-3 py-2 text-right font-mono text-champagne">{row.sessions}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function AdminAnalyticsDashboard() {
  const [secret, setSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);

  const loadSummary = async (token: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/analytics/summary', {
        headers: { 'x-admin-secret': token },
        cache: 'no-store',
      });
      const data = (await response.json()) as { ok?: boolean; error?: string; summary?: Summary };
      if (!response.ok || !data.summary) {
        if (response.status === 401) {
          setError('密鑰不正確，請再確認一次。');
        } else if (response.status === 503) {
          setError('分析服務尚未設定完成，請確認環境變數。');
        } else {
          setError(data.error || '讀取摘要失敗，請稍後再試。');
        }
        setSummary(null);
        return;
      }
      setSummary(data.summary);
    } catch {
      setError('連線失敗，請稍後再試。');
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const token = secret.trim();
    if (!token) {
      setError('請輸入你的管理密鑰。');
      return;
    }
    void loadSummary(token);
  };

  return (
    <div className="min-h-screen bg-navy text-foreground px-4 py-10">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <header className="space-y-2">
          <p className="text-xs tracking-wide text-champagne/70">僅供內部使用 · 不會被搜尋引擎收錄</p>
          <h1 className="text-3xl font-bold gradient-text">匿名分析摘要</h1>
          <p className="text-champagne/80">
            這裡只顯示匿名、不含個資的彙總數字。請輸入你的管理密鑰後再查看。
          </p>
        </header>

        <form onSubmit={handleSubmit} className="card-mystic p-5 space-y-4">
          <label className="block space-y-2">
            <span className="text-sm text-champagne">管理密鑰</span>
            <input
              type="password"
              autoComplete="off"
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
              className="w-full min-h-11 rounded-xl border border-champagne/30 bg-navy/60 px-3 text-white"
              placeholder="輸入 ADMIN_ANALYTICS_SECRET"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="min-h-11 rounded-xl bg-gradient-to-r from-champagne to-champagne-dark px-5 font-medium text-navy disabled:opacity-60"
          >
            {loading ? '讀取中…' : '查看摘要'}
          </button>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </form>

        {summary && (
          <div className="space-y-8">
            <p className="text-sm text-champagne/75">以下是目前資料庫裡的匿名彙總，重新整理後可再查一次。</p>
            <section className="grid gap-4 sm:grid-cols-2">
              <div className="card-mystic p-5">
                <p className="text-sm text-champagne/75">總事件數</p>
                <p className="mt-2 text-3xl font-mono text-white">{summary.totals.events}</p>
              </div>
              <div className="card-mystic p-5">
                <p className="text-sm text-champagne/75">不重複匿名工作階段</p>
                <p className="mt-2 text-3xl font-mono text-white">{summary.totals.unique_sessions}</p>
              </div>
            </section>

            <CountTable
              title="年齡層分布"
              keyLabel="年齡層"
              rows={summary.age_brackets.map((row) => ({
                key: labelOrRaw(AGE_LABELS, row.age_bracket),
                events: row.events,
                sessions: row.sessions,
              }))}
            />

            <CountTable
              title="UTM 來源"
              keyLabel="來源"
              rows={summary.utm.sources.map((row) => ({
                key: labelUtm(row.value),
                events: row.events,
                sessions: row.sessions,
              }))}
            />
            <CountTable
              title="UTM 媒介"
              keyLabel="媒介"
              rows={summary.utm.mediums.map((row) => ({
                key: labelUtm(row.value),
                events: row.events,
                sessions: row.sessions,
              }))}
            />
            <CountTable
              title="UTM 活動"
              keyLabel="活動"
              rows={summary.utm.campaigns.map((row) => ({
                key: labelUtm(row.value),
                events: row.events,
                sessions: row.sessions,
              }))}
            />

            <CountTable
              title="轉換漏斗"
              keyLabel="步驟"
              rows={Object.entries(summary.funnel).map(([key, value]) => ({
                key: FUNNEL_LABELS[key] ?? key,
                events: value.events,
                sessions: value.sessions,
              }))}
            />

            <CountTable
              title="區塊瀏覽"
              keyLabel="區塊"
              rows={summary.habits.sections_viewed.map((row) => ({
                key: labelOrRaw(SECTION_LABELS, row.section),
                events: row.events,
                sessions: row.sessions,
              }))}
            />

            <CountTable
              title="功能使用習慣"
              keyLabel="功能"
              rows={[
                { key: '每日塔羅', ...summary.habits.tarot_used },
                { key: '個人流年', ...summary.habits.yearly_forecast_used },
                { key: '分享點擊', ...summary.habits.share_clicked },
              ]}
            />
          </div>
        )}
      </div>
    </div>
  );
}
