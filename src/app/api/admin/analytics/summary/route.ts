import { authorizeAdminRequest } from '@/server/analyticsAuth';
import { getAnalyticsSummary } from '@/server/analyticsDb';

export async function GET(request: Request) {
  const auth = authorizeAdminRequest(request.headers);
  if (!auth.ok) {
    return Response.json(
      { ok: false, error: auth.error },
      {
        status: auth.status,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  try {
    const summary = await getAnalyticsSummary();
    return Response.json(
      { ok: true, summary },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { ok: false, error: 'unable to load summary' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
