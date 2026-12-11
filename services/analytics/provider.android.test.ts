import { isProductionAnalyticsBuild } from './buildPolicy';
import { analyticsProvider } from './provider.android';
import { getAnalytics, logEvent, resetAnalyticsData, setAnalyticsCollectionEnabled, setConsent } from '@react-native-firebase/analytics';

jest.mock('./buildPolicy', () => ({ isProductionAnalyticsBuild: jest.fn(() => true) }));

jest.mock('@react-native-firebase/analytics', () => ({
  getAnalytics: jest.fn(() => ({})),
  logEvent: jest.fn().mockResolvedValue(undefined),
  resetAnalyticsData: jest.fn().mockResolvedValue(undefined),
  setAnalyticsCollectionEnabled: jest.fn().mockResolvedValue(undefined),
  setConsent: jest.fn().mockResolvedValue(undefined),
}));
beforeEach(() => { jest.clearAllMocks(); (isProductionAnalyticsBuild as jest.Mock).mockReturnValue(true); });
it('grants analytics only, with collection disabled before applying consent', async () => {
  await analyticsProvider.configure(true);
  expect(setConsent).toHaveBeenCalledWith(getAnalytics(), { analytics_storage: true, ad_storage: false, ad_user_data: false, ad_personalization: false });
  expect((setAnalyticsCollectionEnabled as jest.Mock).mock.calls.map(call => call[1])).toEqual([false, true]);
  expect((setAnalyticsCollectionEnabled as jest.Mock).mock.invocationCallOrder[0]).toBeLessThan((setConsent as jest.Mock).mock.invocationCallOrder[0]);
  expect(resetAnalyticsData).not.toHaveBeenCalled();
});
it('disables collection and resets local analytics on withdrawal', async () => {
  await analyticsProvider.configure(false);
  expect(setAnalyticsCollectionEnabled).toHaveBeenCalledTimes(1);
  expect(setAnalyticsCollectionEnabled).toHaveBeenCalledWith(getAnalytics(), false);
  expect(setConsent).toHaveBeenCalledWith(getAnalytics(), expect.objectContaining({ analytics_storage: false }));
  expect(resetAnalyticsData).toHaveBeenCalled();
});
it('forwards only the typed event payload', async () => {
  await analyticsProvider.log('round_complete', { activity_id: 'tracing' });
  expect(logEvent).toHaveBeenCalledWith(getAnalytics(), 'round_complete', { activity_id: 'tracing' });
});

it('denies collection and drops direct events in non-production even after a saved opt-in', async () => {
  (isProductionAnalyticsBuild as jest.Mock).mockReturnValue(false);
  await analyticsProvider.configure(true);
  await analyticsProvider.log('round_complete', { activity_id: 'tracing' });
  expect(setAnalyticsCollectionEnabled).toHaveBeenCalledTimes(1);
  expect(setAnalyticsCollectionEnabled).toHaveBeenCalledWith(getAnalytics(), false);
  expect(setConsent).toHaveBeenCalledWith(getAnalytics(), { analytics_storage: false, ad_storage: false, ad_user_data: false, ad_personalization: false });
  expect(resetAnalyticsData).toHaveBeenCalled();
  expect(logEvent).not.toHaveBeenCalled();
});
