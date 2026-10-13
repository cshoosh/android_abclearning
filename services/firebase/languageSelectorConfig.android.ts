import { fetchAndActivate, getBoolean, getRemoteConfig } from '@react-native-firebase/remote-config';

const LANGUAGE_SELECTOR_ENABLED = 'language_selector_enabled';
let visibilityRequest: Promise<boolean> | undefined;

export function fetchLanguageSelectorVisibility(): Promise<boolean> {
  if (!visibilityRequest) {
    visibilityRequest = loadLanguageSelectorVisibility();
  }
  return visibilityRequest;
}

async function loadLanguageSelectorVisibility(): Promise<boolean> {
  try {
    const config = getRemoteConfig();
    config.defaultConfig = {
      ...config.defaultConfig,
      [LANGUAGE_SELECTOR_ENABLED]: false,
    };
    config.settings = {
      fetchTimeoutMillis: 5000,
      minimumFetchIntervalMillis: 5 * 60 * 1000,
    };
    await fetchAndActivate(config);
    return getBoolean(config, LANGUAGE_SELECTOR_ENABLED);
  } catch {
    return false;
  }
}
