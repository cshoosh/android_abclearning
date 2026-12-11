import Constants from 'expo-constants';

export function allowsProductionAnalytics(isDevelopmentBuild: boolean, environment: unknown): boolean {
  return !isDevelopmentBuild && environment === 'production';
}

export function isProductionAnalyticsBuild(): boolean {
  return allowsProductionAnalytics(__DEV__, Constants.expoConfig?.extra?.appEnvironment);
}
