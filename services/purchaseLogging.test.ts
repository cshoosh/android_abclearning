import { LOG_LEVEL } from 'react-native-purchases';
import { logPurchaseSdkMessage } from './purchaseLogging';

jest.mock('react-native-purchases', () => ({
  LOG_LEVEL: { DEBUG: 'DEBUG', INFO: 'INFO', WARN: 'WARN', ERROR: 'ERROR' },
}));

beforeEach(() => {
  for (const level of ['error', 'warn', 'info', 'debug', 'log'] as const) {
    jest.spyOn(console, level).mockImplementation(() => undefined);
  }
});
afterEach(() => jest.restoreAllMocks());

it.each([
  'PurchasesError(code=PurchaseCancelledError, message=cancelled)',
  'PURCHASE_CANCELLED_ERROR',
  'The user cancelled the purchase.',
  'Purchase was canceled.',
])('does not send expected cancellation to console or LogBox: %s', message => {
  logPurchaseSdkMessage(LOG_LEVEL.ERROR, message);
  for (const level of ['error', 'warn', 'info', 'debug', 'log'] as const) {
    expect(console[level]).not.toHaveBeenCalled();
  }
});

it('preserves actual billing failures and diagnostic messages', () => {
  logPurchaseSdkMessage(LOG_LEVEL.ERROR, 'Billing unavailable');
  logPurchaseSdkMessage(LOG_LEVEL.WARN, 'Store connection interrupted');
  logPurchaseSdkMessage(LOG_LEVEL.DEBUG, 'Fetching offerings');
  expect(console.error).toHaveBeenCalledWith('[RevenueCat] Billing unavailable');
  expect(console.warn).toHaveBeenCalledWith('[RevenueCat] Store connection interrupted');
  expect(console.debug).toHaveBeenCalledWith('[RevenueCat] Fetching offerings');
});
