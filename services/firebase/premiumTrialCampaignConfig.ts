export const PREMIUM_TRIAL_CUTOFF_KEY = 'premium_trial_cutoff_utc';
// Launch window is 90 days from 2026-10-03. Update the Firebase Remote Config value
// before launch if the public release date changes.
export const DEFAULT_PREMIUM_TRIAL_CUTOFF_UTC = '';
export const DEFAULT_PREMIUM_TRIAL_CUTOFF_MS = 0;

export async function fetchPremiumTrialCampaignCutoff(): Promise<number> {
  return 0;
}
