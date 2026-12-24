import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';
import { HeroFeatureBullets, HeroHeadline } from '@/components/HeroIntro';
import { buildPageMetadata } from '@/lib/pageMetadata';

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: '天命密碼 | 雙曆命理解碼 · 發現真實的你',
    description:
      '唯一結合陽曆/陰曆雙曆命理的數字解碼工具。輸入陽曆生日，自動換算農曆，揭示外在性格與內在天命的反差指數。免費測試。',
    path: '/',
  }),
  title: {
    absolute: '天命密碼 | 雙曆命理解碼 · 發現真實的你',
  },
};

export default function HomePage() {
  return (
    <HomeClient
      heroHeadline={<HeroHeadline />}
      heroFeatures={<HeroFeatureBullets />}
    />
  );
}
