import { Moon, Sparkles, Sun } from 'lucide-react';

export function HeroHeadline() {
  return (
    <div className="space-y-3 md:space-y-4">
      <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight">
        <span className="gradient-text">雙曆命理</span>，解碼
        <br />
        <span className="gradient-text-purple">真實的你</span>
      </h1>
      <p className="text-base md:text-xl text-champagne/80 max-w-2xl mx-auto leading-relaxed">
        <span className="md:hidden">
          輸入陽曆生日，自動換算農曆，看見你的外在性格與內在天命反差。
        </span>
        <span className="hidden md:inline">
          90% 的命理工具只看陽曆。我們結合<strong className="text-white">農曆陰曆</strong>，
          揭示<strong className="text-champagne">外在性格</strong>與<strong className="text-purple-300">內在天命</strong>的反差指數。
          僅需輸入陽曆生日，農曆自動換算，發現世人看不見的另一個你。
        </span>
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
