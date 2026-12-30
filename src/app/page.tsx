import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';
import { HeroExamplePair, HeroFeatureBullets, HeroHeadline } from '@/components/HeroIntro';
import { SITE_DESCRIPTION, SITE_TITLE } from '@/lib/brand';
import { buildPageMetadata } from '@/lib/pageMetadata';

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: '/',
  }),
  title: {
    absolute: SITE_TITLE,
  },
};

export default function HomePage() {
  return (
    <HomeClient
      heroHeadline={<HeroHeadline />}
      heroExample={<HeroExamplePair />}
      heroFeatures={<HeroFeatureBullets />}
    />
  );
}
