import { createActivityAnalytics } from './activityAnalytics';
import { analyticsProvider } from './provider';
export { analyticsAvailable } from './provider';
export const activityAnalytics = createActivityAnalytics(analyticsProvider);
