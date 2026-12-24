import { verifyReceiptToken } from '@/lib/receiptToken';
import { birthInputToDate } from '@/lib/checkoutInput';
import { calculateDualDestiny } from '@/utils/destinyCalculator';
import {
  buildPremiumDepthReport,
  premiumReportToHtml,
  premiumReportToMarkdown,
} from '@/lib/premiumReport';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  const format = url.searchParams.get('format') ?? 'json';
  const verified = verifyReceiptToken(token);

  if (!verified.ok) {
    return Response.json({ error: verified.error }, { status: 401 });
  }

  const calculation = calculateDualDestiny(
    birthInputToDate(verified.payload),
    verified.payload.birthHour
  );
  const report = buildPremiumDepthReport(calculation);

  if (format === 'md' || format === 'markdown') {
    return new Response(premiumReportToMarkdown(report, calculation.birthData), {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': 'attachment; filename="destiny-code-premium-report.md"',
      },
    });
  }

  if (format === 'html') {
    return new Response(premiumReportToHtml(report, calculation.birthData), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': 'attachment; filename="destiny-code-premium-report.html"',
      },
    });
  }

  return Response.json({
    ok: true,
    sessionId: verified.payload.sid,
    report,
  });
}
