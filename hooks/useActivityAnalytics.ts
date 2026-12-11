import { useEffect } from 'react';
import { AppState } from 'react-native';
import { usePathname } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { activityAnalytics, analyticsAvailable } from '../services/analytics';

export function useActivityAnalytics() {
  const pathname = usePathname();
  const hydrated = useAppStore(state => state.hydrated);
  const language = useAppStore(state => state.language);
  const premium = useAppStore(state => state.premium);
  const trial = useAppStore(state => state.premiumTrialEndsAt);
  const consent = useAppStore(state => state.analyticsEnabled);
  useEffect(() => {
    activityAnalytics.setForeground(AppState.currentState === 'active');
    const timer = setInterval(() => activityAnalytics.checkpoint(), 30_000);
    const subscription = AppState.addEventListener('change', state => activityAnalytics.setForeground(state === 'active'));
    return () => { clearInterval(timer); subscription.remove(); activityAnalytics.setForeground(false); };
  }, []);
  useEffect(() => { activityAnalytics.navigate(pathname); }, [pathname]);
  useEffect(() => {
    activityAnalytics.setContext({ language, access_tier: trial ? 'trial' : premium ? 'premium' : 'free' });
  }, [language, premium, trial]);
  useEffect(() => {
    if (!analyticsAvailable) {
      void activityAnalytics.setEnabled(false);
      return;
    }
    // Wait for persisted consent: resetting the SDK during hydration would rotate
    // a consenting installation ID on every launch and invalidate retention.
    if (!hydrated) return;
    void activityAnalytics.setEnabled(consent === true);
  }, [hydrated, consent]);
}
