const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withPlayUploadSigning(config) {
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
      `            storeFile file(System.getenv("ABC_PLAY_UPLOAD_KEYSTORE") ?: "upload-key.jks")\n` +
      `            storePassword System.getenv("ABC_PLAY_UPLOAD_STORE_PASSWORD")\n` +
      `            keyAlias System.getenv("ABC_PLAY_UPLOAD_KEY_ALIAS")\n` +
      `            keyPassword System.getenv("ABC_PLAY_UPLOAD_KEY_PASSWORD")\n` +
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
    contents += `\n\ngradle.taskGraph.whenReady { graph ->\n` +
      `    if (graph.allTasks.any { it.name == "bundleRelease" }) {\n` +
      `        def requiredUploadVariables = ["ABC_PLAY_UPLOAD_KEYSTORE", "ABC_PLAY_UPLOAD_STORE_PASSWORD", "ABC_PLAY_UPLOAD_KEY_ALIAS", "ABC_PLAY_UPLOAD_KEY_PASSWORD"]\n` +
      `        def missingUploadVariables = requiredUploadVariables.findAll { !System.getenv(it) }\n` +
      `        if (!missingUploadVariables.isEmpty()) {\n` +
      `            throw new GradleException("Missing Google Play upload signing variables: " + missingUploadVariables.join(", "))\n` +
      `        }\n` +
      `        if (!android.signingConfigs.release.storeFile.exists()) {\n` +
      `            throw new GradleException("Google Play upload keystore was not found: " + android.signingConfigs.release.storeFile)\n` +
      `        }\n` +
      `    }\n` +
      `}\n`;

    config.modResults.contents = contents;
    return config;
  });
};
