const withProductionAnalytics = require('./withProductionAnalytics');
const firebaseConfig = require('../firebase.json');

async function applyManifest(existingValue?: string) {
  const config = withProductionAnalytics({ name: 'ABC Friends', slug: 'abc-friends' });
  const application = { 'meta-data': existingValue === undefined ? [] : [
    { $: { 'android:name': 'firebase_analytics_collection_deactivated', 'android:value': existingValue } },
  ] };
  const result = await config.mods.android.manifest({
    ...config,
    modResults: { manifest: { $: {}, application: [application] } },
    modRequest: { platform: 'android', modName: 'manifest', projectRoot: process.cwd(), platformProjectRoot: `${process.cwd()}/android`, introspect: true },
  });
  return result.modResults.manifest.application[0]['meta-data'] as { $: Record<string, string> }[];
}

it('uses a build-type-specific native gate while default collection remains off', async () => {
  const metadata = await applyManifest();
  expect(metadata).toHaveLength(1);
  expect(metadata[0].$).toMatchObject({ 'android:name': 'firebase_analytics_collection_deactivated', 'android:value': '${abcAnalyticsDeactivated}', 'tools:replace': 'android:value' });
  expect(firebaseConfig['react-native'].analytics_auto_collection_enabled).toBe(false);
  expect(firebaseConfig['react-native'].analytics_default_allow_analytics_storage).toBe(false);
  expect(firebaseConfig['react-native'].analytics_default_allow_ad_storage).toBe(false);
});

it('replaces a stale permanent native kill switch instead of adding a duplicate entry', async () => {
  const metadata = await applyManifest('true');
  expect(metadata).toHaveLength(1);
  expect(metadata[0].$).toMatchObject({ 'android:value': '${abcAnalyticsDeactivated}', 'tools:node': 'replace' });
});

it('blocks advertising identifiers and Privacy Sandbox permissions in generated app configuration', () => {
  const appConfig = require('../app.json');
  expect(appConfig.expo.android.blockedPermissions).toEqual(expect.arrayContaining([
    'com.google.android.gms.permission.AD_ID',
    'android.permission.ACCESS_ADSERVICES_AD_ID',
    'android.permission.ACCESS_ADSERVICES_ATTRIBUTION',
    'android.permission.ACCESS_ADSERVICES_TOPICS',
  ]));
});

async function applyGradle(environment: string, contents = 'android {}') {
  const config = withProductionAnalytics({ name: 'ABC Friends', slug: 'abc-friends', extra: { appEnvironment: environment } });
  const result = await config.mods.android.appBuildGradle({
    ...config, modResults: { contents, language: 'groovy' },
    modRequest: { platform: 'android', modName: 'appBuildGradle', projectRoot: process.cwd(), platformProjectRoot: `${process.cwd()}/android`, introspect: true },
  });
  return result.modResults.contents as string;
}
it('permits the native SDK only for non-debuggable production release builds', async () => {
  const gradle = await applyGradle('production');
  expect(gradle).toContain('(true && buildType.name == "release" && !buildType.debuggable) ? "false" : "true"');
});
it.each(['development', 'preview', 'test', ''])('permanently disables the native SDK in %s builds', async environment => {
  expect(await applyGradle(environment)).toContain('(false && buildType.name == "release"');
});
it('replaces its old environment block on incremental prebuild', async () => {
  const gradle = await applyGradle('preview', await applyGradle('production'));
  expect(gradle.match(/android.buildTypes.configureEach/g)).toHaveLength(1);
  expect(gradle).not.toContain('(true &&');
});
