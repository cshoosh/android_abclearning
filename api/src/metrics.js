import keys from '../../services/metrics/keys.json';
const MAX_BYTES = 8192;
const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export function validateMetrics(body) {
  if (!body || Object.keys(body).sort().join(',') !== 'counters,version' || body.version !== 1 || !body.counters || typeof body.counters !== 'object' || Array.isArray(body.counters)) return false;
  const entries = Object.entries(body.counters);
  return entries.length > 0 && entries.length <= keys.length && entries.every(([key, count]) => keys.includes(key) && Number.isInteger(count) && count > 0 && count <= 1000);
}
export async function receiveMetrics(request, env) {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  if (!env.METRICS_DB || !env.METRICS_RATE_LIMITER) return json({ error: 'metrics_unavailable' }, 503);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'invalid_content_type' }, 415);
  // Transient, rotating abuse key only. No IP or user agent goes to D1 or application logs.
  const input = `${Math.floor(Date.now() / 60000)}:${request.headers.get('cf-connecting-ip') ?? 'unknown'}`;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  const key = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  const allowed = await env.METRICS_RATE_LIMITER.limit({ key });
  if (!allowed.success) return json({ error: 'rate_limited' }, 429);
  let payload;
  const reader = request.body?.getReader();
  if (!reader) return json({ error: 'invalid_payload' }, 400);
  try {
    let bytes = 0;
    let text = '';
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) { await reader.cancel(); return json({ error: 'payload_too_large' }, 413); }
      text += decoder.decode(value, { stream: true });
    }
    payload = JSON.parse(text + decoder.decode());
  } catch { return json({ error: 'invalid_payload' }, 400); }
  if (!validateMetrics(payload)) return json({ error: 'invalid_payload' }, 400);
  const day = new Date().toISOString().slice(0, 10);
  try {
    await env.METRICS_DB.batch(Object.entries(payload.counters).map(([metric, count]) =>
      env.METRICS_DB.prepare('INSERT INTO daily_metrics(day,metric,count) VALUES(?,?,?) ON CONFLICT(day,metric) DO UPDATE SET count=count+excluded.count').bind(day, metric, count)));
  } catch { return json({ error: 'metrics_unavailable' }, 503); }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
export async function pruneMetrics(env) {
  if (env.METRICS_DB) await env.METRICS_DB.prepare("DELETE FROM daily_metrics WHERE day < date('now', '-89 days')").run();
}
