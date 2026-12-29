'use client';

import type { ReactNode } from 'react';
import { trackFeedbackClick as trackFeedbackPixel } from '@/lib/adPixels';
import { trackFeedbackClicked } from '@/lib/analytics';
import type { FeedbackPlacement, FeedbackTarget } from '@/lib/feedbackUrl';

type FeedbackLinkProps = {
  target: FeedbackTarget;
  placement: FeedbackPlacement;
  className?: string;
  children?: ReactNode;
};

export default function FeedbackLink({
  target,
  placement,
  className,
  children = '意見回饋／聯絡我們',
}: FeedbackLinkProps) {
  const isHttps = target.kind === 'https';

  return (
    <a
      href={target.href}
      className={className}
      {...(isHttps ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={() => {
        trackFeedbackPixel();
        trackFeedbackClicked(placement);
      }}
    >
      {children}
    </a>
  );
}
