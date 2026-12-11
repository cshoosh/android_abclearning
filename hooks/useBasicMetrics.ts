import { useEffect } from 'react';
import { AppState } from 'react-native';
import { usePathname } from 'expo-router';
import { requireOptionalNativeModule } from 'expo';
import { basicMetrics, basicMetricsAvailable } from '../services/metrics';
import { installErrorCounts } from '../services/metrics/errors';
let opened = false;
export function useBasicMetrics() {
  const pathname = usePathname();
  useEffect(() => {
    const enabled = basicMetricsAvailable();
    const native = requireOptionalNativeModule<{ consumeCounts(enabled: boolean): Promise<{ native_crash: number; anr: number }> }>('AggregateCrashes');
    // Disabled builds only reset the local baseline; they do not read historical exits.
    void native?.consumeCounts(enabled).then(counts => {
      if (!enabled) return;
      for (const category of ['native_crash', 'anr'] as const) if (counts[category]) basicMetrics.error(category, counts[category]);
    }).catch(() => undefined);
    if (!enabled) return;
    if (!opened) { opened = true; basicMetrics.appOpen(); }
    const removeErrors = installErrorCounts();
    const timer = setInterval(() => { void basicMetrics.flush(); }, 60_000);
    const listener = AppState.addEventListener('change', state => { if (state !== 'active') void basicMetrics.flush(); });
    return () => { removeErrors(); clearInterval(timer); listener.remove(); };
  }, []);
  useEffect(() => { if (basicMetricsAvailable()) basicMetrics.open(pathname); }, [pathname]);
}
