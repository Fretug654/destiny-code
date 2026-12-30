import { cn } from '@/lib/utils';
import { SITE_BRAND } from '@/lib/brand';

interface BrandMarkProps {
  className?: string;
  /** Pixel size of the square viewBox (width & height) */
  size?: number;
  title?: string;
}

/**
 * Minimal 鐵畫狂墨 seal: ink blade + crimson dot, gold ring.
 */
export default function BrandMark({ className, size = 32, title = SITE_BRAND }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect width="64" height="64" rx="14" className="fill-navy" />
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="12"
        stroke="#e6c78a"
        strokeWidth="1.5"
        fill="none"
        opacity="0.85"
      />
      <path
        d="M18 46 L46 18 M22 42 L38 26"
        stroke="#e6c78a"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M14 32 C14 22 22 16 32 16 C42 16 50 22 50 32 C50 42 42 48 32 48 C22 48 14 42 14 32 Z"
        stroke="rgba(230,199,138,0.35)"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="44" cy="40" r="5" fill="#b91c1c" opacity="0.9" />
      <circle cx="44" cy="40" r="2" fill="#fbbf24" opacity="0.6" />
    </svg>
  );
}