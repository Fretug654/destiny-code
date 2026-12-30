import Image from 'next/image';
import { Moon, Sparkles, Sun } from 'lucide-react';
import { LANDING_EXAMPLE } from '@/lib/landingExample';

export function HeroHeadline() {
  return (
    <div className="space-y-2 md:space-y-4">
      <h1 className="text-[1.65rem] md:text-5xl lg:text-6xl font-bold leading-tight">
        <span className="gradient-text">別人眼中的你，和私底下的你，差多少？</span>
      </h1>
      <p className="text-sm md:text-xl text-champagne/80 max-w-2xl mx-auto leading-relaxed">
        輸入陽曆生日，30 秒看見你的內外反差百分比，以及外在與內在的武俠水墨角色卡。輕鬆有趣，免費、免註冊。
      </p>
    </div>
  );
}

export function HeroExamplePair() {
  const example = LANDING_EXAMPLE;

  return (
    <aside
      className="max-w-md mx-auto w-full min-w-0 rounded-2xl border border-champagne/25 bg-navy/45 px-3 py-2.5 md:px-4 md:py-3"
      aria-label="範例結果"
    >
      <div className="flex items-center justify-center gap-2 mb-2">
        <span className="inline-flex items-center rounded-full border border-champagne/40 bg-champagne/10 px-2 py-0.5 text-[11px] font-medium tracking-wide text-champagne">
          範例
        </span>
        <p className="text-[11px] md:text-xs text-champagne/75">別人的結果長這樣，不是你的測算</p>
      </div>
      <div className="flex items-center justify-center gap-3 md:gap-5">
        <div className="flex flex-col items-center gap-1 min-w-0">
          <p className="text-[10px] font-medium text-champagne">外在</p>
          <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-lg overflow-hidden border border-champagne/50">
            <Image
              src={example.solarSrc}
              alt={example.solarAlt}
              width={64}
              height={64}
              className="object-cover w-full h-full"
              sizes="64px"
            />
          </div>
          <p className="text-[11px] font-medium text-champagne truncate max-w-[4.5rem]">{example.solarTitle}</p>
        </div>

        <div className="text-center px-1">
          <p className="text-[10px] text-champagne/80">內外反差</p>
          <p className="text-3xl md:text-4xl font-bold font-mono text-white leading-none">{example.contrastIndex}%</p>
          <p className="mt-1 text-[11px] text-champagne">{example.levelLabel}</p>
        </div>

        <div className="flex flex-col items-center gap-1 min-w-0">
          <p className="text-[10px] font-medium text-purple-300">內在</p>
          <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-lg overflow-hidden border border-purple-400/50">
            <Image
              src={example.lunarSrc}
              alt={example.lunarAlt}
              width={64}
              height={64}
              className="object-cover w-full h-full"
              sizes="64px"
            />
          </div>
          <p className="text-[11px] font-medium text-purple-300 truncate max-w-[4.5rem]">{example.lunarTitle}</p>
        </div>
      </div>
    </aside>
  );
}

export function HeroFeatureBullets() {
  const features = [
    { icon: Sun, title: '陽曆外在性格', desc: '生命路徑、天賦數、九宮格、流年' },
    { icon: Moon, title: '陰曆內在天命', desc: '隱藏命格、潛意識天賦、因果課題' },
    { icon: Sparkles, title: '反差指數與角色卡', desc: '內外反差百分比、武俠水墨角色、人格洞察' },
  ] as const;

  return (
    <div className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto pt-8 w-full min-w-0">
      {features.map((feature, i) => (
        <div
          key={feature.title}
          className="card-mystic p-5 text-center group min-w-0"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="p-3 rounded-xl bg-gradient-to-br from-champagne/10 to-purple-500/10 border border-champagne/20 inline-block mb-3 group-hover:border-champagne/40 transition-colors">
            <feature.icon className="w-6 h-6 text-champagne" />
          </div>
          <h2 className="font-semibold text-white mb-1">{feature.title}</h2>
          <p className="text-sm text-champagne/75">{feature.desc}</p>
        </div>
      ))}
    </div>
  );
}
