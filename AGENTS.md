This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Android production builds (EAS is not required)

Build and sign Google Play Android App Bundles locally with Android Studio, the Android SDK and Gradle. For this Expo SDK version, use the versioned Expo docs before changing the native build setup: https://docs.expo.dev/versions/v57.0.0/ and https://docs.expo.dev/guides/local-app-production/.

- Keep `android/` generated through Expo prebuild; do not hand-edit generated native files. Before a release, sync it from app config and config plugins with `npx expo prebuild --platform android --clean`.
- Build the Play AAB from the generated Android project with `cd android && ./gradlew :app:bundleRelease`. The output is `android/app/build/outputs/bundle/release/app-release.aab`.
- Production builds must use the existing Google Play upload keystore. Configure `ABC_PLAY_UPLOAD_KEYSTORE`, `ABC_PLAY_UPLOAD_STORE_PASSWORD`, `ABC_PLAY_UPLOAD_KEY_ALIAS`, and `ABC_PLAY_UPLOAD_KEY_PASSWORD` in the local build environment. Never upload an AAB signed with the debug keystore.
- Upload the signed AAB manually in Google Play Console. EAS Build and EAS Submit are optional services and are not part of this project's required release process.

## Rules

- For every new or changed user-facing string, use the `abckids-localization` skill: add Urdu, Korean, and Arabic copy and regression coverage in the same change. Keep screen text out of inline translation literals.

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Translation completion gate (required for every feature)

A feature is incomplete until every new or changed user-facing string is localized in English, Urdu, Korean, and Arabic in the same change. This includes visible text, accessibility labels/hints, loading/error/empty/success messages, alerts, speech prompts, and native share sheets.

- Read [docs/LOCALIZATION.md](docs/LOCALIZATION.md) and use the `abckids-localization` skill before changing copy.
- Add new English source copy to `localization/messages.ts` with `ur`, `ko`, and `ar` together. Its type requires every supported locale. Existing dictionary entries can still be edited in `localization/index.ts`. Never leave new text relying on the English fallback.
- Render text through the shared `components/AppText` `Text`. Native accessibility props, alerts, speech and share messages must call `translateText` explicitly with the selected language. A translation entry alone does not localize a native prop.
- For dynamic phrases, add a `{named}` message template with the same placeholders in every locale and representative generated samples in `localization/dynamic-copy.json`. Include conditional variants, names, letters and counts. Keep runtime variables intact.
- `localization/source-copy.test.ts` scans app source independently of the translation catalog. Do not add missing translations to its exceptions or skip the check to finish a feature. Exceptions are for documented brands, learning targets and technical values only.
- Run `npm run lint`, `npm run typecheck`, and `npm test`. Lint and the web production build run the localization gate automatically; GitHub Actions runs all quality checks on pushes and pull requests.
- If copy comes from remote content, computed concatenation, a new source directory or a new rendering wrapper, extend the source gate or add explicit content/rendering regression coverage in the same change. The scanner cannot prove arbitrary runtime text is translated.
