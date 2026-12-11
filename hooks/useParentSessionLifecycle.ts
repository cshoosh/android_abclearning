import { useEffect } from 'react';
import { AppState } from 'react-native';
import { isParentCheckoutActive, subscribeParentCheckout } from '../services/parentCheckoutSession';
import { useAppStore } from '../store/useAppStore';

// A native checkout temporarily backgrounds Android. Keep the parent screen
// mounted, with a bounded allowance if the user leaves while checkout is open.
const CHECKOUT_BACKGROUND_LIMIT_MS = 2 * 60_000;
const CHECKOUT_RETURN_GRACE_MS = 1_000;

export function useParentSessionLifecycle() {
  useEffect(() => {
    let currentState = AppState.currentState;
    let lockTimer: ReturnType<typeof setTimeout> | undefined;
    const clearLockTimer = () => {
      clearTimeout(lockTimer);
      lockTimer = undefined;
    };
    const refreshTrial = () => useAppStore.getState().refreshPremiumTrial();
    const scheduleLock = (delay: number) => {
      clearLockTimer();
      lockTimer = setTimeout(() => {
        if (currentState !== 'active') useAppStore.getState().lockParent();
      }, delay);
    };
    const appStateListener = AppState.addEventListener('change', state => {
      currentState = state;
      clearLockTimer();
      if (state === 'active') refreshTrial();
      else if (isParentCheckoutActive()) scheduleLock(CHECKOUT_BACKGROUND_LIMIT_MS);
      else useAppStore.getState().lockParent();
    });
    const unsubscribeCheckout = subscribeParentCheckout(() => {
      // Native results can arrive just before the foreground event. Allow that
      // event to settle; lock if the app really remains in the background.
      if (!isParentCheckoutActive() && currentState !== 'active') {
        scheduleLock(CHECKOUT_RETURN_GRACE_MS);
      }
    });
    const timer = setInterval(refreshTrial, 60_000);
    return () => {
      clearLockTimer();
      clearInterval(timer);
      appStateListener.remove();
      unsubscribeCheckout();
    };
  }, []);
}
