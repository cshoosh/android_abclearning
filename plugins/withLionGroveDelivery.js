const { withSettingsGradle, withAppBuildGradle, withMainApplication } = require('@expo/config-plugins');

module.exports = function withLionGroveDelivery(config) {
  withSettingsGradle(config, (mod) => {
    const settings = mod.modResults;
    if (!settings.contents.includes("include ':liongrove'")) {
      settings.contents += "\ninclude ':liongrove'\nproject(':liongrove').projectDir = new File(rootDir, '../modules/lion-grove/feature')\n";
    }
    return mod;
  });
  withAppBuildGradle(config, (mod) => {
    const file = mod.modResults;
    if (!file.contents.includes("dynamicFeatures += [':liongrove']")) {
      file.contents += "\nandroid { dynamicFeatures += [':liongrove'] }\n";
    }
    return mod;
  });
  return withMainApplication(config, (mod) => {
    const file = mod.modResults;
    const application = 'com.google.android.play.core.splitcompat.SplitCompatApplication()';
    if (!file.contents.includes(application)) {
      const pattern = /class MainApplication\s*:\s*Application\(\)/;
      if (!pattern.test(file.contents)) throw new Error('Could not configure SplitCompat in MainApplication');
      file.contents = file.contents.replace(pattern, 'class MainApplication : ' + application);
    }
    return mod;
  });
};
