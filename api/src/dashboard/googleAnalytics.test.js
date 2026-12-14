import { describe, expect, it, vi } from 'vitest';
import { googleAnalyticsQuery, parseGoogleAnalytics, readGoogleAnalytics } from './googleAnalytics.js';
import { dashboardApi } from './index.js';
const headers = names => names.map(name => ({ name }));
const metricValues = values => values.map(value => ({ value: String(value) }));
const data = () => ({ reports: [
  { metricHeaders: headers(['activeUsers', 'newUsers', 'sessions', 'eventCount', 'userEngagementDuration']), metadata: { timeZone: 'Asia/Karachi' }, rows: [{ metricValues: metricValues([3, 2, 5, 19, 125.5]) }] },
  { metricHeaders: headers(['activeUsers', 'sessions', 'eventCount']), rows: [{ dimensionValues: [{ value: '20261214' }], metricValues: metricValues([2, 4, 10]) }] },
  { metricHeaders: headers(['eventCount']), rows: [{ dimensionValues: [{ value: 'round_complete' }], metricValues: metricValues([8]) }], rowCount: 1 },
] });
const request = token => new Request('https://api.example/admin/google-analytics?days=7', { headers: token ? { 'X-GA-Access-Token': token } : {} });
const accessToken = 'ya29.test-short-lived-credential';
describe('Google Analytics reports', () => {
  it('queries only the fixed Android stream, excludes the historical QA version and bounds dates/rows', () => {
    const query = googleAnalyticsQuery(30);
    expect(query.requests).toHaveLength(3);
    for (const report of query.requests) {
      expect(report.dateRanges).toEqual([{ startDate: '29daysAgo', endDate: 'today' }]);
      expect(JSON.stringify(report.dimensionFilter)).toContain('16526607381');
      expect(JSON.stringify(report.dimensionFilter)).toContain('1.0.10');
    }
    expect(query.requests[2].limit).toBe('100');
    expect(() => googleAnalyticsQuery(900)).toThrow();
  });
  it('keeps range-wide distinct users separate from daily users and respects the GA time zone', () => {
    const report = parseGoogleAnalytics(data(), 7, new Date('2026-12-13T20:30:00Z'));
    expect(report.range).toEqual({ days: 7, start: '2026-12-08', end: '2026-12-14' });
    expect(report.totals.activeUsers).toBe(3);
    expect(report.totals.userEngagementDuration).toBe(125.5);
    expect(report.daily).toHaveLength(7); expect(report.daily[0].eventCount).toBe(0);
    expect(report.events).toEqual([{ name: 'round_complete', eventCount: 8 }]);
    expect(report.timeZone).toBe('Asia/Karachi');
  });
  it('distinguishes valid empty data from malformed responses, and exposes reporting limits', () => {
    const empty = data(); for (const report of empty.reports) delete report.rows;
    expect(parseGoogleAnalytics(empty, 1).totals.eventCount).toBe(0);
    const limited = data(); limited.reports[0].metadata.subjectToThresholding = true;
    expect(parseGoogleAnalytics(limited, 1).limited).toBe(true);
    expect(() => parseGoogleAnalytics({}, 1)).toThrow();
    const malformed = data(); malformed.reports[0].rows[0].metricValues[0].value = 'private text';
    expect(() => parseGoogleAnalytics(malformed, 1)).toThrow();
  });
  it('does not call Google without a short-lived credential; never forwards arbitrary URLs', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(data())));
    expect((await readGoogleAnalytics(request(), 7, fetch)).status).toBe(409); expect(fetch).not.toHaveBeenCalled();
    const result = await readGoogleAnalytics(request(accessToken), 7, fetch);
    expect(result.report.totals.sessions).toBe(5);
    expect(fetch.mock.calls[0][0]).toBe('https://analyticsdata.googleapis.com/v1beta/properties/569138497:batchRunReports');
    expect(fetch.mock.calls[0][1].redirect).toBe('manual');
    expect(JSON.stringify(result)).not.toContain(accessToken);
  });
  it.each([[302, 503], [400, 503], [401, 409], [403, 502], [404, 503], [429, 503], [500, 503]])('sanitizes upstream status %i without returning fake zero totals', async (upstream, expected) => {
    const result = await readGoogleAnalytics(request(accessToken), 7, async () => new Response('private upstream detail', { status: upstream }));
    expect(result.status).toBe(expected); expect(result.report).toBeUndefined(); expect(JSON.stringify(result)).not.toContain('private');
  });
  it('enforces the existing admin boundary before reading Google and needs no D1 or service-account key', async () => {
    const reader = vi.fn().mockResolvedValue({ report: { totals: { eventCount: 10 } } });
    const response = await dashboardApi(request(accessToken), {}, async () => ({ status: 403, error: 'admin_access_required' }), reader);
    expect(response.status).toBe(403); expect(reader).not.toHaveBeenCalled();
    const allowed = await dashboardApi(request(accessToken), {}, async () => ({ uid: 'owner' }), reader);
    expect(allowed.status).toBe(200); expect(reader).toHaveBeenCalledTimes(1);
  });
  it('distinguishes transport failures and invalid reports without exposing provider details', async () => {
    const network = await readGoogleAnalytics(request(accessToken), 7, async () => { throw new TypeError('private transport detail'); });
    expect(network).toEqual({ status: 503, error: 'google_analytics_network_error' });
    const timeout = await readGoogleAnalytics(request(accessToken), 7, async () => { throw new DOMException('private timeout detail', 'AbortError'); });
    expect(timeout.error).toBe('google_analytics_timeout');
    const invalid = await readGoogleAnalytics(request(accessToken), 7, async () => new Response('{}'));
    expect(invalid.error).toBe('google_analytics_response_invalid');
    expect(JSON.stringify([network, timeout, invalid])).not.toContain('private');
  });
  it('allows the analytics credential header only on the protected GA reporting preflight', async () => {
    const env = { DASHBOARD_ORIGIN: 'https://abcfriends.021labs.online' };
    const preflight = path => new Request('https://api.example'+path, { method: 'OPTIONS', headers: { Origin: env.DASHBOARD_ORIGIN, 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization,x-ga-access-token' } });
    expect((await dashboardApi(preflight('/admin/google-analytics'), env)).status).toBe(204);
    expect((await dashboardApi(preflight('/admin/metrics'), env)).status).toBe(403);
  });
});
