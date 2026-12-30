import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import InfoPageLayout from '@/components/InfoPageLayout';
import ResultPreviewCard from '@/components/ResultPreviewCard';
import { buildResultSummary, parseResultSlug } from '@/lib/resultSlug';
import { SITE_BRAND, TWITTER_CREATOR } from '@/lib/brand';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return [{ slug: '7-3-34' }, { slug: '1-1-0' }, { slug: '11-22-40' }];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const parsed = parseResultSlug(slug);
  if (!parsed) {
    return {
      title: '找不到結果',
      robots: { index: false, follow: false },
    };
  }

  const title = `雙曆反差 ${parsed.gap}%`;
  const description = `${buildResultSummary(parsed.solar, parsed.lunar, parsed.gap)}僅供娛樂與自我探索參考。`;
  const path = `/r/${slug}`;
  const ogImage = `/r/${slug}/opengraph-image`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'zh_TW',
      url: path,
      siteName: SITE_BRAND,
      title: `${title} | ${SITE_BRAND}`,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${SITE_BRAND} ${parsed.gap}%` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_BRAND}`,
      description,
      creator: TWITTER_CREATOR,
      images: [ogImage],
    },
  };
}

async function ResultPreviewContent({ params }: PageProps) {
  const { slug } = await params;
  const parsed = parseResultSlug(slug);
  if (!parsed) notFound();

  return (
    <InfoPageLayout title="雙曆反差結果">
      <div className="space-y-6">
        <ResultPreviewCard solar={parsed.solar} lunar={parsed.lunar} gap={parsed.gap} />
        <div className="flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-11 px-6 py-3 rounded-xl bg-gradient-to-r from-champagne to-champagne-dark text-navy font-semibold shadow-lg shadow-champagne/30 hover:from-champagne/90 hover:to-champagne-dark/90 transition-all"
          >
            測測我的雙曆反差
          </Link>
        </div>
      </div>
    </InfoPageLayout>
  );
}

export default function ResultPreviewPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <InfoPageLayout title="雙曆反差結果">
          <p className="text-center text-champagne/80">正在載入結果預覽…</p>
        </InfoPageLayout>
      }
    >
      <ResultPreviewContent params={params} />
    </Suspense>
  );
}
