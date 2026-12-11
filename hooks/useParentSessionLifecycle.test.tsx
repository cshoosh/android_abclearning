import React from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useParentSessionLifecycle } from './useParentSessionLifecycle';
import { isParentCheckoutActive, withParentCheckoutSession } from '../services/parentCheckoutSession';
const renderer = require('react-test-renderer');

const mockLockParent = jest.fn();
const mockRefreshTrial = jest.fn();
jest.mock('../store/useAppStore', () => ({ useAppStore: {
  getState: () => ({ lockParent: mockLockParent, refreshPremiumTrial: mockRefreshTrial }),
} }));

let changeState: (state: AppStateStatus) => void;
const remove = jest.fn();
function Harness() { useParentSessionLifecycle(); return null; }
let tree: ReturnType<typeof renderer.create>;

beforeEach(async () => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, callback) => {
    changeState = callback;
    return { remove };
  });
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  changeState('active');
  mockRefreshTrial.mockClear();
});

afterEach(async () => {
  await renderer.act(async () => { tree.unmount(); });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function startCheckout() {
  let finish!: () => void;
  const result = withParentCheckoutSession(() => new Promise<void>(resolve => { finish = resolve; }));
  return { finish, result };
}

it('locks immediately for a normal app switch and refreshes the trial on return', () => {
  changeState('background');
  expect(mockLockParent).toHaveBeenCalledTimes(1);
  changeState('active');
  expect(mockRefreshTrial).toHaveBeenCalledTimes(1);
});

it.each(['foreground-first', 'result-first'])('keeps the parent screen after checkout closes (%s)', async order => {
  const checkout = startCheckout();
  changeState('background');
  jest.advanceTimersByTime(10_000);
  expect(mockLockParent).not.toHaveBeenCalled();
  if (order === 'foreground-first') changeState('active');
  checkout.finish();
  await checkout.result;
  if (order === 'result-first') changeState('active');
  jest.advanceTimersByTime(2_000);
  expect(mockLockParent).not.toHaveBeenCalled();
  expect(isParentCheckoutActive()).toBe(false);
  changeState('background');
  expect(mockLockParent).toHaveBeenCalledTimes(1);
});

it('locks if checkout finishes but the user stays outside the app', async () => {
  const checkout = startCheckout();
  changeState('background');
  checkout.finish();
  await checkout.result;
  jest.advanceTimersByTime(1_000);
  expect(mockLockParent).toHaveBeenCalledTimes(1);
});

it('bounds the unlocked background time even if checkout never returns', async () => {
  const checkout = startCheckout();
  changeState('background');
  jest.advanceTimersByTime(120_000);
  expect(mockLockParent).toHaveBeenCalledTimes(1);
  checkout.finish();
  await checkout.result;
});

it('cleans up background locks and trial refresh timers on unmount', async () => {
  const checkout = startCheckout();
  changeState('background');
  await renderer.act(async () => { tree.unmount(); });
  checkout.finish();
  await checkout.result;
  jest.advanceTimersByTime(180_000);
  expect(mockLockParent).not.toHaveBeenCalled();
  expect(mockRefreshTrial).not.toHaveBeenCalled();
  expect(remove).toHaveBeenCalledTimes(1);
});
