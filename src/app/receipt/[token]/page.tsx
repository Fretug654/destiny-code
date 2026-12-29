import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import FeedbackLink from '@/components/FeedbackLink';
import InfoPageLayout from '@/components/InfoPageLayout';
import PremiumPurchaseTracker from '@/components/PremiumPurchaseTracker';
import PremiumReportView from '@/components/PremiumReportView';
import ReceiptActions from '@/components/ReceiptActions';
import { birthInputToDate } from '@/lib/checkoutInput';
import { getFeedbackTarget } from '@/lib/feedbackUrl';
import { buildPremiumDepthReport } from '@/lib/premiumReport';
import { verifyReceiptToken } from '@/lib/receiptToken';
import { calculateDualDestiny } from '@/utils/destinyCalculator';

export const metadata: Metadata = {
  title: '深度報告收據',
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ token: string }>;
};

async function ReceiptContent({ params }: PageProps) {
  const { token } = await params;
  const verified = verifyReceiptToken(decodeURIComponent(token));

  if (!verified.ok) {
    return (
      <InfoPageLayout title="無法開啟收據">
        <div className="space-y-4">
          <p>{verified.error}</p>
          <p className="text-sm text-champagne/75">
            請確認你使用的是付款成功後的完整連結。免費測算仍可直接在首頁使用。
          </p>
          <Link href="/" className="inline-flex min-h-11 items-center text-champagne underline">
            回到首頁
          </Link>
        </div>
      </InfoPageLayout>
    );
  }

  const calculation = calculateDualDestiny(
    birthInputToDate(verified.payload),
    verified.payload.birthHour
  );
  const report = buildPremiumDepthReport(calculation);
  const feedbackTarget = getFeedbackTarget();

  return (
    <InfoPageLayout title="深度報告收據">
      <div className="space-y-6">
        <PremiumPurchaseTracker sessionId={verified.payload.sid} />
        <ReceiptActions token={token} />
        <p className="no-print text-sm text-champagne/75">
          請收藏這個連結。之後不必登入，也能再次打開完整報告。
        </p>
        {feedbackTarget && (
          <p className="no-print text-sm text-champagne/75">
            付款或報告若有問題，歡迎透過
            <FeedbackLink
              target={feedbackTarget}
              placement="receipt"
              className="underline hover:text-champagne transition-colors mx-1"
            />
            與我們聯繫。請一併保留這個收據連結，方便核對。
          </p>
        )}
        <PremiumReportView report={report} birth={calculation.birthData} />
      </div>
    </InfoPageLayout>
  );
}

export default function ReceiptPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <InfoPageLayout title="深度報告收據">
          <p>正在開啟你的深度報告…</p>
        </InfoPageLayout>
      }
    >
      <ReceiptContent params={params} />
    </Suspense>
  );
}
