'use client';

import { Download, Printer } from 'lucide-react';

type ReceiptActionsProps = {
  token: string;
};

export default function ReceiptActions({ token }: ReceiptActionsProps) {
  const encoded = encodeURIComponent(token);

  return (
    <div className="no-print flex flex-col sm:flex-row gap-3">
      <a
        href={`/api/receipt?token=${encoded}&format=md`}
        className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-champagne to-champagne-dark text-navy font-semibold px-4"
      >
        <Download className="w-4 h-4" />
        下載 Markdown 報告
      </a>
      <a
        href={`/api/receipt?token=${encoded}&format=html`}
        className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-champagne/30 text-champagne font-medium px-4 hover:bg-champagne/10"
      >
        <Download className="w-4 h-4" />
        下載 HTML 報告
      </a>
      <button
        type="button"
        onClick={() => window.print()}
        className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-champagne/30 text-champagne font-medium px-4 hover:bg-champagne/10"
      >
        <Printer className="w-4 h-4" />
        列印／另存 PDF
      </button>
    </div>
  );
}
