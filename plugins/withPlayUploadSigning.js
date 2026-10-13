const { withAndroidManifest, withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withPlayUploadSigning(config) {
  config = withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error('Could not find the Android application manifest node.');
    }

    config.modResults.manifest.$['xmlns:tools'] ??= 'http://schemas.android.com/tools';
    application['meta-data'] ??= [];
    const analyticsDisabled = application['meta-data'].find(
      (entry) => entry.$['android:name'] === 'firebase_analytics_collection_deactivated',
    );

    if (analyticsDisabled) {
      analyticsDisabled.$['android:value'] = 'true';
    } else {
      application['meta-data'].push({
        $: {
          'android:name': 'firebase_analytics_collection_deactivated',
          'android:value': 'true',
          'tools:replace': 'android:value',
        },
      });
    }
    if (analyticsDisabled) {
      analyticsDisabled.$['tools:replace'] = 'android:value';
      analyticsDisabled.$['tools:node'] = 'replace';
    }

    return config;
  });

  return withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;

    if (contents.includes('System.getenv("ABC_PLAY_UPLOAD_KEYSTORE")')) {
      return config;
    }

    const signingConfigsPattern = /(    signingConfigs \{\n)([\s\S]*?)(\n    \}\n    buildTypes \{)/;
    if (!signingConfigsPattern.test(contents)) {
      throw new Error('Could not find the Android signingConfigs block.');
    }

    contents = contents.replace(signingConfigsPattern, (_match, start, body, end) => (
      `${start}${body}\n        release {\n` +
      `            storeFile file(System.getenv("ABC_PLAY_UPLOAD_KEYSTORE") ?: "debug.keystore")\n` +
      `            storePassword System.getenv("ABC_PLAY_UPLOAD_STORE_PASSWORD") ?: "android"\n` +
      `            keyAlias System.getenv("ABC_PLAY_UPLOAD_KEY_ALIAS") ?: "androiddebugkey"\n` +
      `            keyPassword System.getenv("ABC_PLAY_UPLOAD_KEY_PASSWORD") ?: "android"\n` +
      `        }${end}`
    ));

    const releaseBuildType = '        release {\n            // Caution! In production, you need to generate your own keystore file.';
    const releaseBuildTypeIndex = contents.indexOf(releaseBuildType);
    if (releaseBuildTypeIndex === -1) {
      throw new Error('Could not find the Android release signing configuration.');
    }
    const beforeReleaseBuildType = contents.slice(0, releaseBuildTypeIndex);
    const fromReleaseBuildType = contents.slice(releaseBuildTypeIndex).replace(
      '            signingConfig signingConfigs.debug',
      '            signingConfig signingConfigs.release',
    );
    contents = beforeReleaseBuildType + fromReleaseBuildType;

    config.modResults.contents = contents;
    return config;
  });
};
