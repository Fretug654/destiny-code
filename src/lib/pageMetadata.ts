import type { Metadata } from 'next';
import { SITE_BRAND, TWITTER_CREATOR } from '@/lib/brand';

const OG_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: `${SITE_BRAND} - 30 秒看見內外反差`,
} as const;

export function buildPageMetadata({
  title,
  description,
  path,
  generatedOgImage = false,
}: {
  title: string;
  description: string;
  path: string;
  generatedOgImage?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'zh_TW',
      url: path,
      siteName: SITE_BRAND,
      title,
      description,
      ...(generatedOgImage ? {} : { images: [OG_IMAGE] }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: TWITTER_CREATOR,
      ...(generatedOgImage ? {} : { images: ['/og-image.png'] }),
    },
  };
}
