// SDK 57's static development serializer fails on SQLite's lazy web worker.
// Expo start sets NODE_ENV to development; production exports use app.json's output.
module.exports = ({ config }) => ({
  ...config,
  web: {
    ...config.web,
    output: process.env.NODE_ENV === 'development' ? 'single' : config.web?.output,
  },
});
