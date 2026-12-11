import type { AnalyticsProvider } from './activityAnalytics';
// Web/iOS have no configured Firebase analytics app in this project.
export const analyticsAvailable = false;
export const analyticsProvider: AnalyticsProvider = {
  configure: async () => {},
  log: async () => {},
};
