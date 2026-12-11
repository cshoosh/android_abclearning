import { LOG_LEVEL, type LogHandler } from 'react-native-purchases';

export const logPurchaseSdkMessage: LogHandler = (level, message) => {
  // RevenueCat logs user cancellation as ERROR, which otherwise opens LogBox.
  // The purchase result records this expected outcome through analytics only.
  if (/PurchaseCancelledError|PURCHASE_CANCELLED|\buser cancel(?:led|ed)\b|\bpurchase (?:was )?cancel(?:led|ed)\b/i.test(message)) return;
  const text = `[RevenueCat] ${message}`;
  switch (level) {
    case LOG_LEVEL.ERROR: console.error(text); break;
    case LOG_LEVEL.WARN: console.warn(text); break;
    case LOG_LEVEL.INFO: console.info(text); break;
    case LOG_LEVEL.DEBUG: console.debug(text); break;
    default: console.log(text);
  }
};
