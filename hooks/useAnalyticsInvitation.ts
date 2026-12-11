import { router } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { analyticsAvailable } from '../services/analytics';
import { shouldInviteAnalytics } from '../domain/analyticsConsent';
export function useAnalyticsInvitation() {
  const state = useAppStore();
  return {
    visible: shouldInviteAnalytics(analyticsAvailable, state.analyticsEnabled, state.analyticsInvitationSeen, state.analyticsChoice),
    dismiss: () => state.patch({ analyticsInvitationSeen: true }),
    review: () => {
      state.patch({ analyticsInvitationSeen: true });
      router.push(state.parentUnlocked ? '/parent-data-sharing' : '/parent-gate?next=analytics');
    },
  };
}
