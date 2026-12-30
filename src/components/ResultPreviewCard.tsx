import Image from 'next/image';
import { getCharacterArt } from '@/lib/characterArt';
import { getContrastLevelLabelFromIndex } from '@/lib/readings';
import { buildResultSummary, type ResultSlugParts } from '@/lib/resultSlug';
import { SITE_BRAND } from '@/lib/brand';

export default function ResultPreviewCard({ solar, lunar, gap }: ResultSlugParts) {
  const solarArt = getCharacterArt(solar);
  const lunarArt = getCharacterArt(lunar);
  const levelLabel = getContrastLevelLabelFromIndex(gap);

  return (
    <article className="card-mystic p-6 md:p-8 space-y-6 w-full max-w-full min-w-0">
      <p className="text-center text-sm text-champagne/80 tracking-wide">鐵畫狂墨 · 內外反差</p>
      <h2 className="text-2xl md:text-3xl font-bold text-center gradient-text">{SITE_BRAND}結果預覽</h2>
      <p className="text-center text-base md:text-lg text-champagne/90 leading-relaxed">
        {buildResultSummary(solar, lunar, gap)}
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-2 min-w-0">
          <p className="text-xs font-medium text-champagne">陽曆 · 外在性格</p>
          <div className="relative w-36 h-36 rounded-xl overflow-hidden border hairline-gold shadow-ink-vignette border-champagne/60">
            <Image
              src={solarArt.src}
              alt={solarArt.alt}
              width={144}
              height={144}
              className="object-cover w-full h-full"
              sizes="144px"
              priority
            />
          </div>
          <p className="font-mono font-bold text-white text-lg">{solar}</p>
          <p className="text-sm font-medium text-champagne">{solarArt.title}</p>
        </div>

        <div className="text-center px-4">
          <p className="text-xs text-champagne/80 mb-1">雙曆反差指數</p>
          <p className="text-5xl font-bold font-mono text-white">{gap}%</p>
          <p className="mt-2 text-sm text-champagne">{levelLabel}</p>
        </div>

        <div className="flex flex-col items-center gap-2 min-w-0">
          <p className="text-xs font-medium text-purple-300">陰曆 · 內在天命</p>
          <div className="relative w-36 h-36 rounded-xl overflow-hidden border hairline-gold shadow-ink-vignette border-purple-400/50">
            <Image
              src={lunarArt.src}
              alt={lunarArt.alt}
              width={144}
              height={144}
              className="object-cover w-full h-full"
              sizes="144px"
              priority
            />
          </div>
          <p className="font-mono font-bold text-white text-lg">{lunar}</p>
          <p className="text-sm font-medium text-purple-300">{lunarArt.title}</p>
        </div>
      </div>

      <p className="text-center text-sm text-champagne/80">
        僅供娛樂與自我探索參考，不構成專業命理、醫療、心理、法律或財務建議。
      </p>
    </article>
  );
}
