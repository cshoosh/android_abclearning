const configure = require('./app.config');
const savedNodeEnvironment = process.env.NODE_ENV;
const savedAppEnvironment = process.env.APP_ENV;
afterEach(() => {
  process.env.NODE_ENV = savedNodeEnvironment;
  if (savedAppEnvironment === undefined) delete process.env.APP_ENV; else process.env.APP_ENV = savedAppEnvironment;
});

it('uses the worker-compatible development output and preserves production settings', () => {
  const config = require('./app.json').expo;
  delete process.env.APP_ENV;
  process.env.NODE_ENV = 'development';
  expect(configure({ config })).toEqual({ ...config, extra: { appEnvironment: 'development' }, web: { ...config.web, output: 'single' } });
  process.env.NODE_ENV = 'production';
  expect(configure({ config })).toEqual({ ...config, extra: { appEnvironment: 'development' } });
});

it.each(['production', 'preview', 'test'])('uses explicit APP_ENV=%s and preserves other extra settings', environment => {
  process.env.APP_ENV = environment;
  const config = { extra: { anotherSetting: true, appEnvironment: 'old' } };
  expect(configure({ config }).extra).toEqual({ anotherSetting: true, appEnvironment: environment });
});

it.each([undefined, '', 'staging', 'Production'])('fails closed for missing or unknown APP_ENV=%s', environment => {
  if (environment === undefined) delete process.env.APP_ENV; else process.env.APP_ENV = environment;
  process.env.NODE_ENV = 'production';
  expect(configure({ config: { extra: { appEnvironment: 'production' } } }).extra.appEnvironment).toBe('development');
});
