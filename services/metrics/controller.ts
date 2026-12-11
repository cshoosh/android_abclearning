import { type Counters, validCount } from './schema';
export interface MetricsStorage { read(): { expiresAt: number; counters: Counters } | null; write(value: { expiresAt: number; counters: Counters }): void }
export function createMetrics(storage: MetricsStorage, send: (counters: Counters) => Promise<void>, enabled: () => boolean, now = Date.now) {
  let loaded = false;
  let counters: Counters = {};
  let expiresAt = 0;
  let pending: Promise<void> | undefined;
  let retryAt = 0;
  let failures = 0;
  function load() {
    if (!loaded) {
      loaded = true;
      try {
        const saved = storage.read();
        if (saved && saved.expiresAt > now()) {
          counters = Object.fromEntries(Object.entries(saved.counters).filter(([key, count]) => validCount(key, count)));
          expiresAt = Math.min(saved.expiresAt, now() + 7 * 86400_000);
        }
      } catch { /* Metrics must never affect play. */ }
    }
    if (expiresAt <= now()) { counters = {}; expiresAt = now() + 7 * 86400_000; }
  }
  function persist() { try { storage.write({ expiresAt, counters }); } catch { /* Best effort, including fatal JS errors. */ } }
  return {
    count(key: string, count = 1) {
      if (!enabled() || !validCount(key, count)) return;
      load();
      counters[key] = Math.min(1000, (counters[key] ?? 0) + count);
      persist();
    },
    flush(): Promise<void> {
      if (!enabled() || pending || now() < retryAt) return pending ?? Promise.resolve();
      load();
      const batch = { ...counters };
      const batchExpiry = expiresAt;
      if (!Object.keys(batch).length) return Promise.resolve();
      pending = send(batch).then(() => {
        // Preserve increments recorded while the request was in flight.
        for (const [key, value] of Object.entries(batchExpiry === expiresAt ? batch : {})) {
          counters[key] = Math.max(0, (counters[key] ?? 0) - value);
          if (!counters[key]) delete counters[key];
        }
        failures = 0; retryAt = 0; persist();
      }).catch(() => {
        failures += 1;
        retryAt = now() + Math.min(3600_000, 60_000 * 2 ** Math.min(failures, 6));
      }).finally(() => { pending = undefined; });
      return pending;
    },
  };
}
