import { fetchAndActivate, getRemoteConfig, getString } from '@react-native-firebase/remote-config';
import {
  DEFAULT_PREMIUM_TRIAL_CUTOFF_UTC,
  PREMIUM_TRIAL_CUTOFF_KEY,
} from './premiumTrialCampaignConfig';

export async function fetchPremiumTrialCampaignCutoff(): Promise<number> {
  const config = getRemoteConfig();
  config.defaultConfig = {
    ...config.defaultConfig,
    [PREMIUM_TRIAL_CUTOFF_KEY]: DEFAULT_PREMIUM_TRIAL_CUTOFF_UTC,
  };
  config.settings = {
    fetchTimeoutMillis: 5000,
    minimumFetchIntervalMillis: 5 * 60 * 1000,
  };

  try {
    await fetchAndActivate(config);
  } catch {
    // Use the last activated/cached value or the in-app default while offline.
  }

  const cutoffUtc = getString(config, PREMIUM_TRIAL_CUTOFF_KEY).trim();
  if (!cutoffUtc) return 0;
  const cutoff = Date.parse(cutoffUtc);
  return Number.isFinite(cutoff) ? cutoff : 0;
}
