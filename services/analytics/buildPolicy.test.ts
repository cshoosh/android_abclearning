import { allowsProductionAnalytics, isProductionAnalyticsBuild } from './buildPolicy';
let mockEnvironment: unknown;
jest.mock('expo-constants', () => ({ __esModule: true, default: { get expoConfig() { return { extra: { appEnvironment: mockEnvironment } }; } } }));
const originalDev = __DEV__;
afterEach(() => { Object.defineProperty(globalThis, '__DEV__', { value: originalDev, writable: true, configurable: true }); });

it.each([undefined, null, '', 'development', 'preview', 'test', 'Production'])('rejects non-production environment %p in a release JS bundle', environment => {
  expect(allowsProductionAnalytics(false, environment)).toBe(false);
});
it('rejects development JS even when APP_ENV is production', () => {
  expect(allowsProductionAnalytics(true, 'production')).toBe(false);
});
it('permits only explicit production in a release JS bundle', () => {
  expect(allowsProductionAnalytics(false, 'production')).toBe(true);
});
it('reads both the runtime development flag and Expo build environment', () => {
  mockEnvironment = 'production';
  Object.defineProperty(globalThis, '__DEV__', { value: false, writable: true, configurable: true });
  expect(isProductionAnalyticsBuild()).toBe(true);
  Object.defineProperty(globalThis, '__DEV__', { value: true, writable: true, configurable: true });
  expect(isProductionAnalyticsBuild()).toBe(false);
  mockEnvironment = 'preview';
  Object.defineProperty(globalThis, '__DEV__', { value: false, writable: true, configurable: true });
  expect(isProductionAnalyticsBuild()).toBe(false);
});
