import { Moon, Sparkles, Sun } from 'lucide-react';

export function HeroHeadline() {
  return (
    <div className="space-y-3 md:space-y-4">
      <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight">
        <span className="gradient-text">別人眼中的你，和私底下的你，差多少？</span>
      </h1>
      <p className="text-base md:text-xl text-champagne/80 max-w-2xl mx-auto leading-relaxed">
        輸入陽曆生日，30 秒測出你的雙曆反差指數，生成專屬武俠水墨命格卡。免費、免註冊。
      </p>
    </div>
  );
}

export function HeroFeatureBullets() {
  const features = [
    { icon: Sun, title: '陽曆外在性格', desc: '生命路徑、天賦數、九宮格、流年' },
    { icon: Moon, title: '陰曆內在天命', desc: '隱藏命格、潛意識天賦、因果課題' },
    { icon: Sparkles, title: '反差指數與洞察', desc: '內外反差百分比、社交分享卡、人格洞察' },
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
