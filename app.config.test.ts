const configure = require('./app.config');
const savedNodeEnvironment = process.env.NODE_ENV;
const savedAppEnvironment = process.env.APP_ENV;

it('keeps Android launcher artwork inside the adaptive circular safe zone', () => {
  const fs = require('node:fs');
  const { PNG } = require('pngjs');
  const config = require('./app.json').expo;
  const image = PNG.sync.read(fs.readFileSync(config.android.adaptiveIcon.foregroundImage));
  expect([image.width, image.height]).toEqual([1024, 1024]);
  // Android reserves the outer region of its 108dp layers for masks and motion.
  const safeRadius = image.width * 33 / 108;
  let visiblePixels = 0;
  let outsideSafeZone = 0;
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (image.data[(y * image.width + x) * 4 + 3] === 0) continue;
      visiblePixels++;
      if (Math.hypot(x - image.width / 2, y - image.height / 2) > safeRadius) outsideSafeZone++;
    }
  }
  expect(visiblePixels).toBeGreaterThan(100000);
  expect(outsideSafeZone).toBe(0);
});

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

it('enables Android release code and resource optimization through prebuild', () => {
  const config = require('./app.json').expo;
  const [, { android }] = config.plugins.find((plugin: unknown) => Array.isArray(plugin) && plugin[0] === 'expo-build-properties');
  expect(android.enableMinifyInReleaseBuilds).toBe(true);
  expect(android.enableShrinkResourcesInReleaseBuilds).toBe(true);
  // Engine JNI and the app's annotated plugin methods are both invoked outside
  // the static Java call graph, so release shrinking must retain both.
  expect(android.extraProguardRules).toContain('-keep class org.godotengine.godot.** { *; }');
  expect(android.extraProguardRules).toContain('-keepattributes RuntimeVisibleAnnotations');
  expect(android.extraProguardRules).toContain('@org.godotengine.godot.plugin.UsedByGodot <methods>;');
});
