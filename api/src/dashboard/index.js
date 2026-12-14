import { readGoogleAnalytics } from './googleAnalytics.js';
import { verifyDashboardAdmin } from './auth.js';
import { reportRange, readReport } from './reports.js';

export function dashboardResponse(body, status, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Vary': 'Origin', 'X-Robots-Tag': 'noindex, nofollow' };
  if (origin) headers['Access-Control-Allow-Origin'] = origin;
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

export async function dashboardApi(request, env, verify = verifyDashboardAdmin, analyticsReader = readGoogleAnalytics) {
  const isAnalytics = new URL(request.url).pathname === '/admin/google-analytics';
  const origin = request.headers.get('origin');
  const allowedOrigin = origin === env.DASHBOARD_ORIGIN ? origin : null;
  // CORS is not authorization: tokens are verified on every actual report request.
  if (origin && !allowedOrigin) return dashboardResponse({ error: 'origin_not_allowed' }, 403);
  if (request.method === 'OPTIONS') {
    if (!allowedOrigin || request.headers.get('access-control-request-method') !== 'GET'
      || (request.headers.get('access-control-request-headers') ?? '').split(',').filter(Boolean).some(header => !['authorization', ...(isAnalytics ? ['x-ga-access-token'] : [])].includes(header.trim().toLowerCase()))) return dashboardResponse({ error: 'preflight_not_allowed' }, 403);
    const response = dashboardResponse(null, 204, allowedOrigin);
    response.headers.set('Access-Control-Allow-Methods', 'GET');
    response.headers.set('Access-Control-Allow-Headers', isAnalytics ? 'Authorization, X-GA-Access-Token' : 'Authorization');
    response.headers.set('Access-Control-Max-Age', '600');
    return response;
  }
  if (request.method !== 'GET') return dashboardResponse({ error: 'method_not_allowed' }, 405, allowedOrigin);
  const admin = await verify(request, env);
  if (admin.error) return dashboardResponse({ error: admin.error }, admin.status, allowedOrigin);
  const range = reportRange(new URL(request.url).searchParams);
  if (!range) return dashboardResponse({ error: 'invalid_range' }, 400, allowedOrigin);
  if (isAnalytics) {
    const result = await analyticsReader(request, range.days);
    return result.error ? dashboardResponse({ error: result.error }, result.status, allowedOrigin) : dashboardResponse(result.report, 200, allowedOrigin);
  }
  if (!env.METRICS_DB) return dashboardResponse({ error: 'dashboard_unavailable' }, 503, allowedOrigin);
  try { return dashboardResponse(await readReport(env.METRICS_DB, range), 200, allowedOrigin); }
  catch { return dashboardResponse({ error: 'dashboard_unavailable' }, 503, allowedOrigin); }
}
