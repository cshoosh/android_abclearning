import { getAnalytics, logEvent, resetAnalyticsData, setAnalyticsCollectionEnabled, setConsent } from '@react-native-firebase/analytics';
import type { AnalyticsProvider } from './activityAnalytics';
export const analyticsAvailable = true;
export const analyticsProvider: AnalyticsProvider = {
  async configure(enabled) {
    const analytics = getAnalytics();
    // Disable first so consent transitions cannot collect events.
    await setAnalyticsCollectionEnabled(analytics, false);
    await setConsent(analytics, {
      analytics_storage: enabled,
      ad_storage: false,
      ad_user_data: false,
      ad_personalization: false,
    });
    if (!enabled) await resetAnalyticsData(analytics);
    if (enabled) await setAnalyticsCollectionEnabled(analytics, true);
  },
  async log(event, parameters) {
    await logEvent(getAnalytics(), event, parameters);
  },
};
