const { withAndroidManifest, withAppBuildGradle } = require('@expo/config-plugins');

const marker = '// ABC Friends production-only analytics';

module.exports = function withProductionAnalytics(config) {
  const production = config.extra?.appEnvironment === 'production';
  config = withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (!application) throw new Error('Could not find the Android application manifest node.');
    config.modResults.manifest.$['xmlns:tools'] ??= 'http://schemas.android.com/tools';
    application['meta-data'] ??= [];
    let entry = application['meta-data'].find(item => item.$['android:name'] === 'firebase_analytics_collection_deactivated');
    if (!entry) {
      entry = { $: { 'android:name': 'firebase_analytics_collection_deactivated' } };
      application['meta-data'].push(entry);
    }
    entry.$['android:value'] = '${abcAnalyticsDeactivated}';
    entry.$['tools:replace'] = 'android:value';
    entry.$['tools:node'] = 'replace';
    return config;
  });
  return withAppBuildGradle(config, (config) => {
    // Gradle resolves the manifest placeholder per build type, independently of JS.
    // Debug stays deactivated even if someone builds it with APP_ENV=production.
    const block = `${marker}\nandroid.buildTypes.configureEach { buildType ->\n` +
      `    buildType.manifestPlaceholders["abcAnalyticsDeactivated"] = ` +
      `(${production} && buildType.name == "release" && !buildType.debuggable) ? "false" : "true"\n` +
      `}\n// End ABC Friends production-only analytics`;
    const previousBlock = /\/\/ ABC Friends production-only analytics[\s\S]*?\/\/ End ABC Friends production-only analytics/;
    config.modResults.contents = previousBlock.test(config.modResults.contents)
      ? config.modResults.contents.replace(previousBlock, block)
      : `${config.modResults.contents}\n\n${block}\n`;
    return config;
  });
};
