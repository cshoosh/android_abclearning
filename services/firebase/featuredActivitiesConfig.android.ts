import { fetchAndActivate, getRemoteConfig, getString } from '@react-native-firebase/remote-config';
import {
  DEFAULT_FEATURED_ACTIVITY_IDS,
  FEATURED_ACTIVITY_IDS_KEY,
  parseFeaturedActivityIds,
} from './featuredActivitiesConfig.shared';

export async function fetchFeaturedActivityIds(): Promise<string[]> {
  try {
    const config = getRemoteConfig();
    config.defaultConfig = {
      ...config.defaultConfig,
      [FEATURED_ACTIVITY_IDS_KEY]: JSON.stringify(DEFAULT_FEATURED_ACTIVITY_IDS),
    };
    config.settings = {
      fetchTimeoutMillis: 5000,
      minimumFetchIntervalMillis: 5 * 60 * 1000,
    };
    try {
      await fetchAndActivate(config);
    } catch {
      // Keep using the last activated value or local default while offline.
    }
    return parseFeaturedActivityIds(getString(config, FEATURED_ACTIVITY_IDS_KEY));
  } catch {
    return DEFAULT_FEATURED_ACTIVITY_IDS;
  }
}
