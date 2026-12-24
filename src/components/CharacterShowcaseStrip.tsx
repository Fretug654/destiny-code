'use client';

import Image from 'next/image';
import { SHOWCASE_CHARACTER_PATHS, getCharacterArt } from '@/lib/characterArt';
import BrandMark from '@/components/BrandMark';

export default function CharacterShowcaseStrip() {
  return (
    <section
      className="max-w-4xl mx-auto pt-6 pb-2 px-2 w-full min-w-0"
      aria-labelledby="jianghu-characters-heading"
    >
      <div className="flex flex-col items-center gap-3 mb-4">
        <div className="flex items-center gap-2 text-champagne/70">
          <BrandMark size={28} />
          <h2 id="jianghu-characters-heading" className="text-sm md:text-base font-medium text-champagne/80">
            江湖命格角色 · <span className="text-champagne">鐵畫狂墨</span>
          </h2>
        </div>
        <p className="text-xs text-champagne/75 max-w-lg text-center leading-relaxed px-2">
          十二種生命路徑，十二位水墨江湖俠影。輸入生日後，你的陽曆與陰曆命格將對應專屬角色人像。
        </p>
      </div>
      <div className="overflow-x-auto pb-2 -mx-2 px-2 max-w-full">
        <ul className="flex gap-3 md:gap-4 w-max max-w-none justify-start md:justify-center md:w-full md:max-w-full md:flex-wrap">
          {SHOWCASE_CHARACTER_PATHS.map((n) => {
            const art = getCharacterArt(n);
            return (
              <li key={n} className="flex-shrink-0 w-[88px] md:w-[100px]">
                <div className="group relative rounded-lg overflow-hidden border border-champagne/25 shadow-ink-vignette bg-navy/40 hover:border-champagne/50 transition-colors">
                  <Image
                    src={art.src}
                    alt={art.alt}
                    width={100}
                    height={100}
                    className="w-full aspect-square object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    sizes="100px"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy via-navy/90 to-transparent px-1.5 py-2">
                    <p className="font-mono text-[11px] text-champagne font-bold">{n}</p>
                    <p className="text-[10px] text-champagne/75 truncate">{art.title}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}