import type { Metadata } from 'next';
import AdminAnalyticsDashboard from '@/components/AdminAnalyticsDashboard';

export const metadata: Metadata = {
  title: '匿名分析摘要',
  description: '內部匿名分析摘要，不對外公開。',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminAnalyticsPage() {
  return <AdminAnalyticsDashboard />;
}
