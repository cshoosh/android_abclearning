import { installErrorCounts } from './errors';
import { basicMetrics } from '.';
jest.mock('.', () => ({ basicMetrics: { error: jest.fn() } }));
it('counts only a coarse error category and always preserves the existing error handler', () => {
  const previous = jest.fn(); let current = previous;
  const utils = { getGlobalHandler: () => current, setGlobalHandler: (handler: typeof current) => { current = handler; } };
  const cleanup = installErrorCounts(utils);
  const error = new Error('private exception detail'); current(error, true);
  expect(basicMetrics.error).toHaveBeenCalledWith('js_fatal');
  expect(previous).toHaveBeenCalledWith(error, true); cleanup(); expect(current).toBe(previous);
});
