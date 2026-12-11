const configure = require('./app.config');

it('uses the worker-compatible development output and preserves production settings', () => {
  const previousEnvironment = process.env.NODE_ENV;
  const config = require('./app.json').expo;
  try {
    process.env.NODE_ENV = 'development';
    expect(configure({ config })).toEqual({ ...config, web: { ...config.web, output: 'single' } });
    process.env.NODE_ENV = 'production';
    expect(configure({ config })).toEqual(config);
  } finally {
    process.env.NODE_ENV = previousEnvironment;
  }
});
