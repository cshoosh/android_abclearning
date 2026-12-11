import { Platform } from 'react-native';
import { fetch } from 'expo/fetch';
import { isProductionAnalyticsBuild } from '../analytics/buildPolicy';
import { activityRoutes, rewardActivities } from '../analytics/catalog';
import { aggregateMetricsStorage } from '../../repositories/aggregateMetrics';
import { createMetrics } from './controller';
import type { ErrorCategory } from './schema';
export const basicMetricsAvailable = () => Platform.OS === 'android' && isProductionAnalyticsBuild();
const metrics = createMetrics(aggregateMetricsStorage, async counters => {
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 8000);
  try {
    const response = await fetch('https://api.abcfriends.021labs.online/metrics', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'omit', redirect: 'error', signal: abort.signal,
      body: JSON.stringify({ version: 1, counters }),
    });
    if (!response.ok) throw new Error('metrics_delivery_failed');
  } finally { clearTimeout(timeout); }
}, basicMetricsAvailable);
const catalogValue = (catalog: Record<string, string>, key: string) => Object.prototype.hasOwnProperty.call(catalog, key) ? catalog[key] : undefined;
export const basicMetrics = {
  appOpen: () => metrics.count('app_open'),
  open(path: string) { const id = catalogValue(activityRoutes, path); if (id) metrics.count(`open:${id}`); },
  miniGame(title: string) { const id = catalogValue(rewardActivities, title); if (id) metrics.count(`open:${id}`); },
  complete(activity: string) { const id = catalogValue(rewardActivities, activity); if (id) metrics.count(`complete:${id}`); },
  error(category: ErrorCategory, count = 1) { metrics.count(`error:${category}`, count); },
  flush: metrics.flush,
};
