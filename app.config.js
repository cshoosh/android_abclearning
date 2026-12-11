// SDK 57's static development serializer fails on SQLite's lazy web worker.
// Expo start sets NODE_ENV to development; production exports use app.json's output.
module.exports = ({ config }) => ({
  ...config,
  // Missing/unknown environments fail closed, even when NODE_ENV is production.
  extra: {
    ...config.extra,
    appEnvironment: ['production', 'preview', 'test'].includes(process.env.APP_ENV)
      ? process.env.APP_ENV
      : 'development',
  },
  web: {
    ...config.web,
    output: process.env.NODE_ENV === 'development' ? 'single' : config.web?.output,
  },
});
