const withPlayUploadSigning = require('./withPlayUploadSigning');
const firebaseConfig = require('../firebase.json');

async function applyManifest(existingValue?: string) {
  const config = withPlayUploadSigning({ name: 'ABC Friends', slug: 'abc-friends' });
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

it('keeps native Analytics available for explicit opt-in while default collection remains off', async () => {
  const metadata = await applyManifest();
  expect(metadata).toHaveLength(1);
  expect(metadata[0].$).toMatchObject({ 'android:name': 'firebase_analytics_collection_deactivated', 'android:value': 'false', 'tools:replace': 'android:value' });
  expect(firebaseConfig['react-native'].analytics_auto_collection_enabled).toBe(false);
  expect(firebaseConfig['react-native'].analytics_default_allow_analytics_storage).toBe(false);
  expect(firebaseConfig['react-native'].analytics_default_allow_ad_storage).toBe(false);
});

it('replaces a stale permanent native kill switch instead of adding a duplicate entry', async () => {
  const metadata = await applyManifest('true');
  expect(metadata).toHaveLength(1);
  expect(metadata[0].$).toMatchObject({ 'android:value': 'false', 'tools:node': 'replace' });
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
