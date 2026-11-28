export const appConfig = {
  environment: __DEV__ ? 'development' : 'production',
  debugTools: __DEV__,
} as const;
