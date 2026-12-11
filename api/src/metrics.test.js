import { describe, expect, it, vi } from 'vitest';
import worker from './index.js';
import { validateMetrics } from './metrics.js';
function fixture() {
  const bind = vi.fn().mockReturnValue({ query: 'bound' });
  const env = { METRICS_DB: { prepare: vi.fn().mockReturnValue({ bind, run: vi.fn() }), batch: vi.fn().mockResolvedValue([]) }, METRICS_RATE_LIMITER: { limit: vi.fn().mockResolvedValue({ success: true }) } };
  return { env, bind };
}
const request = body => new Request('https://api.example/metrics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
describe('minimal aggregate metrics', () => {
  it('writes only server-day, allowlisted metric and count; never request metadata', async () => {
    const { env, bind } = fixture(); const log = vi.spyOn(console, 'log');
    const response = await worker.fetch(request({ version: 1, counters: { app_open: 2, 'error:native_crash': 1 } }), env);
    expect(response.status).toBe(204);
    expect(bind).toHaveBeenCalledWith(new Date().toISOString().slice(0, 10), 'app_open', 2);
    expect(env.METRICS_DB.batch).toHaveBeenCalledTimes(1); expect(log).not.toHaveBeenCalled(); log.mockRestore();
  });
  it.each([
    { version: 1, counters: { child_name: 1 } }, { version: 1, counters: { app_open: 1 }, deviceId: 'x' },
    { version: 1, counters: { app_open: -1 } }, { version: 1, counters: { app_open: 1.1 } },
    { version: 1, counters: { app_open: 1001 } }, { version: 1, counters: {} }, { version: 2, counters: { app_open: 1 } },
  ])('rejects invalid or identifying payloads: %j', async body => {
    const { env } = fixture(); expect(validateMetrics(body)).toBe(false);
    expect((await worker.fetch(request(body), env)).status).toBe(400); expect(env.METRICS_DB.batch).not.toHaveBeenCalled();
  });
  it('limits body size and applies abuse protection before database work', async () => {
    const { env } = fixture();
    expect((await worker.fetch(request({ padding: 'x'.repeat(9000) }), env)).status).toBe(413);
    env.METRICS_RATE_LIMITER.limit.mockResolvedValue({ success: false });
    expect((await worker.fetch(request({ version: 1, counters: { app_open: 1 } }), env)).status).toBe(429);
    expect(env.METRICS_DB.batch).not.toHaveBeenCalled();
  });
  it('fails closed without infrastructure and does not expose database errors', async () => {
    expect((await worker.fetch(request({}), {})).status).toBe(503);
    const { env } = fixture(); env.METRICS_DB.batch.mockRejectedValue(Error('private db detail'));
    const response = await worker.fetch(request({ version: 1, counters: { app_open: 1 } }), env);
    expect(response.status).toBe(503); expect(await response.text()).not.toContain('private');
  });
  it('prunes only old aggregate rows on the scheduled job', async () => {
    const { env } = fixture(); await worker.scheduled({}, env);
    expect(env.METRICS_DB.prepare).toHaveBeenCalledWith("DELETE FROM daily_metrics WHERE day < date('now', '-89 days')");
  });
});
