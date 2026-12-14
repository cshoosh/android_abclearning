# Android delivery and optimization review — December 14, 2026

The remaining app changes add real Play Feature Delivery progress for the shared Friends Playground download and enable release minification/resource shrinking through Expo SDK 57's `expo-build-properties` plugin.

Review fixes:

- Reject non-finite/unknown byte sizes, clamp valid percentages to 0–100 and keep an indeterminate spinner while the download size is unknown or the game is opening.
- Format visible percentages with the selected locale and translate the progress accessibility label with the existing habitat copy. Remove the event subscription when the screen unmounts.
- Preserve the Godot engine's JNI entry points and the app's `@UsedByGodot` control methods/annotations under R8. The initial engine-only keep rule did not cover the app's custom plugin methods.
- Keep the latest master lockfile's CI repairs; add only the SDK-compatible build-properties dependency.

Validation: lint, typecheck, all 193 Jest tests and `npm ci --dry-run --ignore-scripts` passed. Expo prebuild regenerated Android from config with `APP_ENV=test`. `:app:minifyReleaseWithR8` passed (including native Kotlin compilation), and R8 seeds retain all nine custom Godot control methods. The build emitted Google Play Services bytecode/stack-map warnings; they did not fail this build.

`expo install --check` flags existing patch gaps for expo-dev-client (57.0.20 → ~57.0.22), expo-linking (57.0.13 → ~57.0.14), expo-router (57.0.29 → ~57.0.32), expo-splash-screen (57.0.10 → ~57.0.12) and expo-sqlite (57.0.4 → ~57.0.7). These packages are outside this change. No signed store bundle was produced or uploaded, and real Play download delivery was not device-tested in this review.

References: [SDK 57 build properties](https://docs.expo.dev/versions/v57.0.0/sdk/build-properties/), [Expo module events](https://docs.expo.dev/modules/module-api/#events), [Android keep rules](https://developer.android.com/topic/performance/app-optimization/add-keep-rules).
