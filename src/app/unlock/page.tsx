import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import InfoPageLayout from '@/components/InfoPageLayout';
import { resolvePaidCheckoutSession } from '@/lib/stripeCheckout';

export const metadata: Metadata = {
  title: '確認付款',
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

async function UnlockContent({ searchParams }: PageProps) {
  const { session_id: sessionId } = await searchParams;
  const resolved = await resolvePaidCheckoutSession(sessionId);

  if (resolved.ok) {
    redirect(`/receipt/${resolved.token}`);
  }

  return (
    <InfoPageLayout title="確認付款">
      <div className="space-y-4">
        <p>{resolved.error}</p>
        <p className="text-sm text-champagne/75">
          免費測算不受影響。若你已完成付款，請稍候再重新整理；或回到首頁重新測算。
        </p>
        <Link href="/" className="inline-flex min-h-11 items-center text-champagne underline">
          回到首頁
        </Link>
      </div>
    </InfoPageLayout>
  );
}

export default function UnlockPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <InfoPageLayout title="確認付款">
          <p>正在確認付款狀態…</p>
        </InfoPageLayout>
      }
    >
      <UnlockContent searchParams={searchParams} />
    </Suspense>
  );
}
