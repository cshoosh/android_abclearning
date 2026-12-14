const ANALYTICS_ENDPOINT = 'https://analyticsdata.googleapis.com/v1beta/properties/569138497:batchRunReports';
const streamFilter = { andGroup: { expressions: [
  { filter: { fieldName: 'streamId', stringFilter: { matchType: 'EXACT', value: '16526607381' } } },
  // 1.0.10 was used for the original emulator/DebugView verification before the
  // production-only policy shipped in 1.0.11. Never import those QA sessions.
  { notExpression: { filter: { fieldName: 'appVersion', stringFilter: { matchType: 'EXACT', value: '1.0.10' } } } },
] } };
const summaryMetrics = ['activeUsers', 'newUsers', 'sessions', 'eventCount', 'userEngagementDuration'];
export function googleAnalyticsQuery(days) {
  if (![1, 7, 30, 90].includes(days)) throw Error('invalid_range');
  const base = { dateRanges: [{ startDate: `${days - 1}daysAgo`, endDate: 'today' }], dimensionFilter: streamFilter, keepEmptyRows: true };
  return { requests: [
    { ...base, metrics: summaryMetrics.map(name => ({ name })), limit: '1' },
    { ...base, dimensions: [{ name: 'date' }], metrics: ['activeUsers', 'sessions', 'eventCount'].map(name => ({ name })), orderBys: [{ dimension: { dimensionName: 'date' } }], limit: '90' },
    { ...base, dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }], orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: '100' },
  ] };
}
function numeric(value) {
  const result = Number(value);
  if (typeof value !== 'string' || !Number.isFinite(result) || result < 0) throw Error('invalid_analytics_response');
  return result;
}
function metricValues(report, row, names) {
  return Object.fromEntries(names.map(name => {
    const index = report.metricHeaders?.findIndex(header => header.name === name);
    if (index === undefined || index < 0) throw Error('invalid_analytics_response');
    return [name, row ? numeric(row.metricValues?.[index]?.value) : 0];
  }));
}
export function parseGoogleAnalytics(data, days, now = new Date()) {
  if (!Array.isArray(data.reports) || data.reports.length !== 3) throw Error('invalid_analytics_response');
  const [summary, dailyReport, eventsReport] = data.reports;
  const timeZone = summary.metadata?.timeZone;
  if (typeof timeZone !== 'string') throw Error('invalid_analytics_response');
  // Relative GA dates use the property's time zone, independently of D1 UTC dates.
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map(part => [part.type, part.value]));
  const end = `${parts.year}-${parts.month}-${parts.day}`;
  const startDate = new Date(end); startDate.setUTCDate(startDate.getUTCDate() - days + 1);
  const daily = new Map();
  for (let offset = 0; offset < days; offset++) {
    const date = new Date(startDate); date.setUTCDate(date.getUTCDate() + offset);
    const day = date.toISOString().slice(0, 10);
    daily.set(day, { day, activeUsers: 0, sessions: 0, eventCount: 0 });
  }
  for (const row of dailyReport.rows ?? []) {
    const value = row.dimensionValues?.[0]?.value;
    if (!/^\d{8}$/.test(value ?? '')) throw Error('invalid_analytics_response');
    const day = `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6)}`;
    if (daily.has(day)) daily.set(day, { day, ...metricValues(dailyReport, row, ['activeUsers', 'sessions', 'eventCount']) });
  }
  const events = (eventsReport.rows ?? []).slice(0, 100).map(row => {
    const name = row.dimensionValues?.[0]?.value;
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(name ?? '')) throw Error('invalid_analytics_response');
    return { name, ...metricValues(eventsReport, row, ['eventCount']) };
  });
  return {
    source: 'google_analytics', propertyId: '569138497', streamId: '16526607381', generatedAt: now.toISOString(),
    range: { days, start: startDate.toISOString().slice(0, 10), end }, timeZone,
    totals: metricValues(summary, summary.rows?.[0], summaryMetrics), daily: [...daily.values()], events,
    limited: data.reports.some(report => report.metadata?.subjectToThresholding || report.metadata?.dataLossFromOtherRow || report.metadata?.samplingMetadatas?.length) || Number(eventsReport.rowCount ?? 0) > 100,
  };
}
export async function readGoogleAnalytics(request, days, fetcher = fetch) {
  const accessToken = request.headers.get('x-ga-access-token') ?? '';
  if (!/^[\x21-\x7e]{16,4096}$/.test(accessToken)) return { status: 409, error: 'google_connection_required' };
  const abort = new AbortController(); const timer = setTimeout(() => abort.abort(), 8000);
  try {
    const response = await fetcher(ANALYTICS_ENDPOINT, {
      method: 'POST', headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      // manual is supported by our pinned Workers runtime and never forwards
      // the credential to a redirect destination. Non-2xx responses fail below.
      body: JSON.stringify(googleAnalyticsQuery(days)), redirect: 'manual', signal: abort.signal,
    });
    if (response.status === 401) return { status: 409, error: 'google_connection_required' };
    if (response.status === 403) return { status: 502, error: 'google_analytics_access_required' };
    if (response.status === 429) return { status: 503, error: 'google_analytics_busy' };
    if (!response.ok) return { status: 503, error: response.status === 400 ? 'google_analytics_query_invalid' : response.status === 404 ? 'google_analytics_property_unavailable' : 'google_analytics_upstream_unavailable' };
    try { return { report: parseGoogleAnalytics(await response.json(), days) }; }
    catch { return { status: 503, error: 'google_analytics_response_invalid' }; }
  } catch (error) { return { status: 503, error: error?.name === 'AbortError' ? 'google_analytics_timeout' : 'google_analytics_network_error' }; }
  finally { clearTimeout(timer); }
}
