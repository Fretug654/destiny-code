import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SiteFooter from './SiteFooter';
import BrandMark from '@/components/BrandMark';
import { SITE_BRAND } from '@/lib/brand';

interface InfoPageLayoutProps {
  title: string;
  updated?: string;
  children: React.ReactNode;
}

export default function InfoPageLayout({ title, updated, children }: InfoPageLayoutProps) {
  return (
    <div className="min-h-screen relative flex flex-col w-full max-w-full min-w-0">
      {/* Background Effects */}
      <div className="fixed inset-0 star-field z-0 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-1 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-2 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-3 pointer-events-none" aria-hidden="true" />

      {/* Gradient overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-navy via-navy to-cosmic-purple z-0 pointer-events-none" aria-hidden="true" />

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col w-full max-w-full min-w-0">
        {/* Header */}
        <header className="px-4 py-6 md:px-8 lg:px-16 w-full max-w-full">
          <nav className="max-w-6xl mx-auto flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-3 min-h-11 min-w-0" aria-label="回到首頁">
                <BrandMark size={40} className="rounded-xl" title={SITE_BRAND} />
                <span className="font-display font-bold text-base sm:text-xl md:text-2xl gradient-text truncate">
                  {SITE_BRAND}
                </span>
              </Link>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 min-h-11 px-2 text-sm text-champagne/75 hover:text-champagne transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                回到首頁
              </Link>
            </div>
          </nav>
        </header>

        {/* Content */}
        <section className="relative z-10 flex-1 flex items-start justify-center px-4 py-8 md:py-16 w-full max-w-full min-w-0">
          <div className="w-full max-w-3xl mx-auto min-w-0">
            <article className="card-mystic p-6 md:p-10 space-y-6 text-champagne/80 leading-relaxed overflow-x-auto">
              <header className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold gradient-text">{title}</h1>
                {updated && (
                  <p className="text-sm text-champagne/75">最後更新：{updated}</p>
                )}
              </header>
              <div className="prose prose-invert max-w-none text-champagne/80">
                {children}
              </div>
            </article>
          </div>
        </section>

        {/* Footer */}
        <SiteFooter />
      </main>
    </div>
  );
}