# Localization: required with every feature

All app copy ships in English (`en`), Urdu (`ur`), Korean (`ko`) and Arabic (`ar`) in the same change. Urdu and Arabic use right-to-left layouts; Korean and English use left-to-right layouts. The English alphabet remains the learning target on Learn ABC. Brands, personal names, prices, links and learning letters can intentionally remain unchanged.

## Keep wording simple

Name the thing a child or parent can see or do: “6 letters”, “4 cards”, “Count to 5”.
Avoid internal terms such as “starter pack”, “sound families”, “library” and pattern
codes such as AB/AAB/ABB in product copy. Use short, natural wording in every
language rather than translating technical English literally. Free lists describe
free play; Premium lists describe the additional things an adult can buy.

## Add or change text

1. Read the `abckids-localization` skill. Identify the exact English source, including punctuation, spacing, emoji and placeholders. Include screen titles, buttons, accessibility labels/hints, loading/empty/error/success states, alerts, speech and native share sheets.
2. Add new source copy to `localization/messages.ts`, with `ur`, `ko`, and `ar` in the same entry. TypeScript requires every supported language. Existing legacy entries remain in `localization/index.ts`; update all locales together when editing them. Keep translations out of screens.
3. Use the shared `Text` from `components/AppText` for visible text. It translates strings automatically. Native props and external dialogs need an explicit `translateText(source, language)` call. Pass the selected language into services; the native share service is an example.
4. For dynamic copy, use a named template in `messages.ts`, preserve every placeholder in every locale, and add generated examples under the exact source template in `localization/dynamic-copy.json`. Include both branches of conditional text, representative counts and letter/name variants. Samples are checked against the source template and must translate in every locale. Existing dynamic translation rules are also supported.
5. Run the checks below before finishing. Do not accept English fallback as feature completion.

A new fixed entry looks like this (example only):

```ts
'New activity': {
  ur: 'نئی سرگرمی',
  ko: '새 활동',
  ar: 'نشاط جديد',
},
```

For `You earned {count} stars!`, keep `{count}` in all translations. Render a complete sentence through `translateText`; do not translate disconnected sentence fragments. The message resolver preserves parameters and translates supported animal/food/title parameters. Personal names, counts, prices and URLs remain intact; Arabic digit localization runs afterwards.

## Automatic checks

```sh
npm run check:localization   # Source-copy gate and localization regressions
npm run lint                 # ESLint, then the localization check
npm run typecheck            # Includes required message locales
npm test                     # Full regression suite, including localization
```

`npm run build:web` runs the localization check before export. `.github/workflows/quality.yml` runs lint, translations, types and tests on pushes and pull requests. To prevent merges when it fails, repository branch protection must require the `Lint, translations, types and tests` check; the workflow file does not configure branch protection itself.

The source gate parses TypeScript/TSX in `app`, `components`, `features`, `data`, `domain`, `hooks`, `services` and `store`. It finds JSX text, copy props, common content fields, translation calls, prose in variables/arrays and dynamic message templates independently of dictionary keys. Missing translations report the source file, line and locale. Native accessibility and input-placeholder literals/templates must also use a translation function. Direct native `Text` imports are checked for copy that bypasses translation. Facts use their existing content-specific translation functions; privacy copy uses its existing Urdu field and the shared resolver for Korean/Arabic.

A synthetic-feature regression proves that newly introduced source copy fails even if nobody remembers to add a hand-written translation test. Additional checks require nonempty translations and matching placeholders. Brands, alphabet targets, technical SVG geometry and the English-only public marketing route (`app/index.web.tsx`) have documented exceptions. The playable web app is checked. Never create an exception for untranslated app copy.

The scanner is a guard, not a proof for arbitrary runtime data: remotely supplied text, computed concatenation, lowercase single words outside recognized UI contexts, and new source folders or custom wrappers require explicit regression coverage or a scanner extension. Avoid those bypasses when adding features. Keep the catalog coverage helper for diagnostics only: a catalog built from dictionaries cannot discover new source text by itself. Unknown strings retain the English runtime fallback so a release remains usable; the development gate rejects missing covered copy.

## Add a supported language

1. Add metadata in `localization/index.ts`: display name, native name, direction and speech locale. `AppLanguage` and the UI language choices derive from this registry; the new-message type derives its required locales from `AppLanguage`.
2. Add translations for existing dictionaries, named messages, learning words, color/shape names, facts, privacy text and generated phrases. Extend the source gate's native-script validation for the new language.
3. Update `expo-localization` supported locales in `app.json` using the matching SDK documentation.
4. Add metadata, content and generated-prompt regressions. Check accessibility, narrow layouts, RTL where applicable and speech on a device.

The selected language is stored with local progress; a first-time install uses a supported device language. Language availability can also depend on the existing remote configuration. Keep those behaviors separate from translation completeness.
