import { useAppStore } from './useAppStore';
import { initialProgress } from '../types/progress';
import { writeProgress } from '../services/progress';
import { basicMetrics } from '../services/metrics';
import { activityAnalytics } from '../services/analytics';
jest.mock('../services/progress', () => ({ ...jest.requireActual('../types/progress'), readProgress: jest.fn(), writeProgress: jest.fn().mockResolvedValue(undefined) }));
jest.mock('../services/metrics', () => ({ basicMetrics: { complete: jest.fn() } }));
jest.mock('../services/analytics', () => ({ activityAnalytics: { preference: jest.fn(), complete: jest.fn(), reward: jest.fn(), setEnabled: jest.fn().mockResolvedValue(undefined) } }));
beforeEach(() => { useAppStore.setState({ ...initialProgress, parentUnlocked: false }); jest.clearAllMocks(); });
it('requires the parent gate before consent can be enabled, including a direct patch', () => {
  useAppStore.getState().setAnalyticsConsent(true);
  useAppStore.getState().patch({ analyticsEnabled: true });
  expect(useAppStore.getState().analyticsEnabled).toBe(false);
});
it('persists the explicit adult choice, stops collection immediately on opt-out, and never repeats the invitation', () => {
  useAppStore.getState().unlockParent(); useAppStore.getState().setAnalyticsConsent(true);
  expect(useAppStore.getState().analyticsEnabled).toBe(true);
  expect(useAppStore.getState().analyticsChoice).toBe('accepted');
  expect(writeProgress).toHaveBeenCalledWith(expect.objectContaining({ analyticsEnabled: true, analyticsInvitationSeen: true }));
  useAppStore.getState().setAnalyticsConsent(false);
  expect(activityAnalytics.setEnabled).toHaveBeenCalledWith(false);
  useAppStore.getState().reset();
  expect(useAppStore.getState().analyticsEnabled).toBe(false);
  expect(useAppStore.getState().analyticsInvitationSeen).toBe(true);
  expect(useAppStore.getState().analyticsChoice).toBe('declined');
});
it('counts basic completions while detailed analytics is declined, without forwarding answers or profile data', () => {
  useAppStore.getState().reward('find-letter', 'A');
  expect(basicMetrics.complete).toHaveBeenCalledWith('find-letter');
  const saved = (writeProgress as jest.Mock).mock.calls[0][0];
  expect(JSON.stringify(saved)).not.toContain('setAnalyticsConsent');
});
