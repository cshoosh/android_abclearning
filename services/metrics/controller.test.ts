import { createMetrics, type MetricsStorage } from './controller';
import { metricKeys } from './schema';
import keys from './keys.json';
function fixture(enabled = true) {
  let saved: ReturnType<MetricsStorage['read']> = null;
  let time = 1000;
  const storage = { read: jest.fn(() => saved), write: jest.fn(value => { saved = JSON.parse(JSON.stringify(value)); }) };
  const send = jest.fn().mockResolvedValue(undefined);
  const metrics = createMetrics(storage, send, () => enabled, () => time);
  return { metrics, storage, send, advance: (ms: number) => { time += ms; }, saved: () => saved };
}
it('shares exactly one allowlist with the ingestion service', () => { expect([...keys].sort()).toEqual([...metricKeys].sort()); });
it('does nothing in development or preview, including local persistence', async () => {
  const f = fixture(false); f.metrics.count('app_open'); await f.metrics.flush();
  expect(f.storage.read).not.toHaveBeenCalled(); expect(f.storage.write).not.toHaveBeenCalled(); expect(f.send).not.toHaveBeenCalled();
});
it('projects aggregate counts only and rejects arbitrary content and identifiers', async () => {
  const f = fixture();
  f.metrics.count('open:find_letter'); f.metrics.count('open:find_letter'); f.metrics.count('child_name');
  f.metrics.count('app_open', NaN); f.metrics.count('app_open', -1); f.metrics.count('error:js_fatal');
  await f.metrics.flush();
  expect(f.send).toHaveBeenCalledWith({ 'open:find_letter': 2, 'error:js_fatal': 1 });
  expect(f.saved()?.counters).toEqual({});
});
it('retains increments made during delivery and serializes concurrent flushes', async () => {
  const f = fixture(); let resolve!: () => void;
  f.send.mockImplementation(() => new Promise<void>(done => { resolve = done; }));
  f.metrics.count('app_open'); const first = f.metrics.flush();
  f.metrics.count('app_open'); expect(f.metrics.flush()).toBe(first);
  resolve(); await first; expect(f.saved()?.counters).toEqual({ app_open: 1 });
});
it('backs off after failure, bounds counts and expires offline data', async () => {
  const f = fixture(); f.send.mockRejectedValue(new Error('offline'));
  f.metrics.count('app_open', 1000); f.metrics.count('app_open', 1000);
  await f.metrics.flush(); await f.metrics.flush(); expect(f.send).toHaveBeenCalledTimes(1);
  expect(f.saved()?.counters).toEqual({ app_open: 1000 });
  f.advance(8 * 86400_000); f.send.mockResolvedValue(undefined);
  f.metrics.count('error:network'); await f.metrics.flush();
  expect(f.send).toHaveBeenLastCalledWith({ 'error:network': 1 });
});
it('survives broken local storage and transport without interrupting play', async () => {
  const storage = { read: () => { throw Error(); }, write: () => { throw Error(); } };
  const metrics = createMetrics(storage, async () => { throw Error(); }, () => true);
  expect(() => metrics.count('app_open')).not.toThrow(); await expect(metrics.flush()).resolves.toBeUndefined();
});
