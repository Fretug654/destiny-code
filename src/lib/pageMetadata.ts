import type { Metadata } from 'next';

const OG_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: '天命密碼 - 雙曆命理解碼',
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
      siteName: '天命密碼',
      title,
      description,
      ...(generatedOgImage ? {} : { images: [OG_IMAGE] }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@Kp_A_X_6_9',
      ...(generatedOgImage ? {} : { images: ['/og-image.png'] }),
    },
  };
}
