import type { PremiumBirthSummary, PremiumDepthReport } from '@/lib/premiumReport';

type PremiumReportViewProps = {
  report: PremiumDepthReport;
  birth: PremiumBirthSummary;
};

export default function PremiumReportView({ report, birth }: PremiumReportViewProps) {
  const hourLine = birth.birthHour !== undefined ? ` · ${birth.birthHour} 時` : '';
  const leap = birth.isLeapMonth ? '（閏月）' : '';

  return (
    <article className="space-y-6 print:text-black">
      <header className="space-y-2">
        <p className="text-sm text-champagne/75 print:text-neutral-600">天命密碼 · 已解鎖深度報告</p>
        <h1 className="text-3xl font-bold gradient-text print:text-black">{report.title}</h1>
        <p className="text-champagne/85 leading-relaxed print:text-neutral-800">{report.summary}</p>
        <p className="text-sm text-champagne/75 print:text-neutral-600">
          陽曆 {birth.solarYear} 年 {birth.solarMonth} 月 {birth.solarDay} 日{hourLine}
          {' → '}
          農曆 {birth.lunarYear} 年 {birth.lunarMonth} 月 {birth.lunarDay} 日{leap}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-champagne print:text-black">{report.conflict.title}</h2>
        <p className="text-xs text-champagne/70 print:text-neutral-600">{report.conflict.caption}</p>
        {report.conflict.body.map((paragraph) => (
          <p key={paragraph} className="text-champagne/85 leading-relaxed print:text-neutral-800">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-champagne print:text-black">{report.love.title}</h2>
        {report.love.body.map((paragraph) => (
          <p key={paragraph} className="text-champagne/85 leading-relaxed print:text-neutral-800">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-champagne print:text-black">{report.career.title}</h2>
        {report.career.body.map((paragraph) => (
          <p key={paragraph} className="text-champagne/85 leading-relaxed print:text-neutral-800">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-champagne print:text-black">{report.wealth.title}</h2>
        {report.wealth.body.map((paragraph) => (
          <p key={paragraph} className="text-champagne/85 leading-relaxed print:text-neutral-800">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-champagne print:text-black">{report.yearly2027.title}</h2>
        <p className="text-champagne/85 leading-relaxed print:text-neutral-800">{report.yearly2027.overview}</p>
        <div className="grid md:grid-cols-2 gap-3">
          {report.yearly2027.months.map((month) => (
            <div
              key={month.month}
              className="rounded-xl border border-champagne/15 bg-navy/40 p-4 space-y-1 print:border-neutral-300 print:bg-white"
            >
              <p className="font-medium text-white print:text-black">
                {month.month} 月 · {month.keyword}
              </p>
              <p className="text-xs text-champagne/70 print:text-neutral-600">
                外在個人月 {month.personalMonth} · 內在個人月 {month.lunarPersonalMonth}
              </p>
              <p className="text-sm text-champagne/80 print:text-neutral-700">感情：{month.love}</p>
              <p className="text-sm text-champagne/80 print:text-neutral-700">事業：{month.career}</p>
              <p className="text-sm text-champagne/80 print:text-neutral-700">財運：{month.wealth}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="text-sm text-champagne/70 print:text-neutral-600">
        僅供娛樂與自我探索參考，不構成專業命理、醫療、心理、法律或財務建議。
      </p>
    </article>
  );
}
