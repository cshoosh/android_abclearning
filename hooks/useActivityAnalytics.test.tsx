import React from 'react';
import { AppState } from 'react-native';
import { useActivityAnalytics } from './useActivityAnalytics';
import { activityAnalytics } from '../services/analytics';
const renderer = require('react-test-renderer');

let mockAnalyticsAvailable = true;
const mockState = { hydrated: false, analyticsEnabled: true, language: 'ur', premium: false, premiumTrialEndsAt: null };
jest.mock('../store/useAppStore', () => ({ useAppStore: (select: (state: typeof mockState) => unknown) => select(mockState) }));
jest.mock('expo-router', () => ({ usePathname: () => '/learn' }));
jest.mock('../services/analytics', () => ({ get analyticsAvailable() { return mockAnalyticsAvailable; }, activityAnalytics: {
  setEnabled: jest.fn().mockResolvedValue(undefined), setContext: jest.fn(),
  setForeground: jest.fn(), navigate: jest.fn(), checkpoint: jest.fn(),
} }));
function Harness() { useActivityAnalytics(); return null; }

beforeEach(() => {
  jest.clearAllMocks(); jest.useFakeTimers();
  jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: jest.fn() });
  mockAnalyticsAvailable = true;
  mockState.hydrated = false; mockState.analyticsEnabled = true;
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

it('waits for saved consent without resetting an opted-in installation during hydration', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  expect(activityAnalytics.setEnabled).not.toHaveBeenCalled();
  mockState.hydrated = true;
  await renderer.act(async () => { tree.update(<Harness />); });
  expect(activityAnalytics.setEnabled).toHaveBeenCalledTimes(1);
  expect(activityAnalytics.setEnabled).toHaveBeenCalledWith(true);
  await renderer.act(async () => { tree.update(<Harness />); });
  expect(activityAnalytics.setEnabled).toHaveBeenCalledTimes(1);
  await renderer.act(async () => { tree.unmount(); });
});

it('applies persisted refusal, checkpoints and cleans up its timer', async () => {
  mockState.hydrated = true; mockState.analyticsEnabled = false;
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  expect(activityAnalytics.setEnabled).toHaveBeenCalledWith(false);
  expect(activityAnalytics.setContext).toHaveBeenCalledWith({ language: 'ur', access_tier: 'free' });
  await renderer.act(async () => { jest.advanceTimersByTime(30_000); });
  expect(activityAnalytics.checkpoint).toHaveBeenCalledTimes(1);
  await renderer.act(async () => { tree.unmount(); });
  jest.advanceTimersByTime(30_000);
  expect(activityAnalytics.checkpoint).toHaveBeenCalledTimes(1);
});

it('disables native collection before hydration when this build is excluded', async () => {
  mockAnalyticsAvailable = false;
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  expect(activityAnalytics.setEnabled).toHaveBeenCalledWith(false);
  mockState.hydrated = true;
  await renderer.act(async () => { tree.update(<Harness />); });
  expect(activityAnalytics.setEnabled).not.toHaveBeenCalledWith(true);
  await renderer.act(async () => { tree.unmount(); });
});
