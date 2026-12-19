import Link from 'next/link';
import { Sparkles, ArrowLeft } from 'lucide-react';
import SiteFooter from './SiteFooter';

interface InfoPageLayoutProps {
  title: string;
  updated?: string;
  children: React.ReactNode;
}

export default function InfoPageLayout({ title, updated, children }: InfoPageLayoutProps) {
  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Background Effects */}
      <div className="fixed inset-0 star-field z-0 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-1 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-2 pointer-events-none" aria-hidden="true" />
      <div className="fixed inset-0 cosmic-orb cosmic-orb-3 pointer-events-none" aria-hidden="true" />

      {/* Gradient overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-navy via-navy to-cosmic-purple z-0 pointer-events-none" aria-hidden="true" />

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <header className="px-4 py-6 md:px-8 lg:px-16">
          <nav className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-3" aria-label="回到首頁">
                <div className="p-2 rounded-xl bg-gradient-to-br from-champagne to-champagne-dark">
                  <Sparkles className="w-6 h-6 text-navy" />
                </div>
                <span className="font-display font-bold text-xl md:text-2xl gradient-text">
                  天命密碼
                </span>
              </Link>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-1.5 text-sm text-champagne/60 hover:text-champagne transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                回到首頁
              </Link>
            </div>
          </nav>
        </header>

        {/* Content */}
        <section className="relative z-10 flex-1 flex items-start justify-center px-4 py-8 md:py-16">
          <div className="w-full max-w-3xl mx-auto">
            <article className="card-mystic p-6 md:p-10 space-y-6 text-champagne/80 leading-relaxed">
              <header className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold gradient-text">{title}</h1>
                {updated && (
                  <p className="text-sm text-champagne/40">最後更新：{updated}</p>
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