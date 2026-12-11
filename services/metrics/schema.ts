import { activityRoutes, rewardActivities } from '../analytics/catalog';
export const activities = [...new Set([...Object.values(activityRoutes), ...Object.values(rewardActivities)])];
export const errorCategories = ['js_fatal', 'js_nonfatal', 'native_crash', 'anr', 'storage', 'network'] as const;
export type ErrorCategory = typeof errorCategories[number];
export const metricKeys = ['app_open', ...activities.flatMap(id => [`open:${id}`, `complete:${id}`]), ...errorCategories.map(id => `error:${id}`)];
export type Counters = Record<string, number>;
export const validCount = (key: string, value: unknown): value is number => metricKeys.includes(key) && typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 1000;
