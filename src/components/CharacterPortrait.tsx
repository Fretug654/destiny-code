'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import { getCharacterArt } from '@/lib/characterArt';

interface CharacterPortraitProps {
  lifePathNumber: number;
  /** 陽曆外在表現／陰曆內在底色 */
  variant: 'solar' | 'lunar';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE = {
  sm: { box: 'w-24 h-24', img: 96 },
  md: { box: 'w-32 h-32 md:w-36 md:h-36', img: 144 },
  lg: { box: 'w-40 h-40 md:w-44 md:h-44', img: 176 },
} as const;

export default function CharacterPortrait({
  lifePathNumber,
  variant,
  className,
  size = 'md',
}: CharacterPortraitProps) {
  const art = getCharacterArt(lifePathNumber);
  const isSolar = variant === 'solar';
  const label = isSolar ? '陽曆 · 外在表現' : '陰曆 · 內在底色';
  const borderAccent = isSolar ? 'border-champagne/60' : 'border-purple-400/50';
  const labelColor = isSolar ? 'text-champagne' : 'text-purple-300';

  const displayNum = art.displayNumber;
  const masterTag = displayNum === 11 || displayNum === 22 || displayNum === 33;

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <p className={cn('text-xs font-medium tracking-wide', labelColor)}>{label}</p>
      <div
        className={cn(
          'relative rounded-xl overflow-hidden',
          'border hairline-gold shadow-ink-vignette',
          borderAccent,
          SIZE[size].box
        )}
      >
        <Image
          src={art.src}
          alt={art.alt}
          width={SIZE[size].img}
          height={SIZE[size].img}
          className="object-cover w-full h-full scale-[1.02]"
          sizes="(max-width: 768px) 25vw, 176px"
          priority={size === 'lg'}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-navy/20"
          aria-hidden
        />
      </div>
      <div className="text-center">
        <p className="font-mono font-bold text-white text-lg leading-none">
          {displayNum}
          {masterTag && (
            <span className="text-[10px] font-normal text-champagne/70 ml-1">大師</span>
          )}
        </p>
        <p className={cn('text-sm font-medium mt-0.5', labelColor)}>{art.title}</p>
      </div>
    </div>
  );
}