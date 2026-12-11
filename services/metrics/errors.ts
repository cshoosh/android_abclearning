import { basicMetrics } from '.';
type Handler = (error: unknown, fatal?: boolean) => void;
type ErrorUtils = { getGlobalHandler(): Handler; setGlobalHandler(handler: Handler): void };
export function installErrorCounts(utils = (globalThis as typeof globalThis & { ErrorUtils?: ErrorUtils }).ErrorUtils) {
  if (!utils) return () => {};
  const previous = utils.getGlobalHandler();
  const handler: Handler = (error, fatal) => {
    try { basicMetrics.error(fatal ? 'js_fatal' : 'js_nonfatal'); } finally { previous(error, fatal); }
  };
  utils.setGlobalHandler(handler);
  return () => { if (utils.getGlobalHandler() === handler) utils.setGlobalHandler(previous); };
}
