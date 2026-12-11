# Activity analytics

Only explicitly marked Android production release builds send optional usage events to Google Analytics for Firebase in the existing `abc-friends-public` project. Parents opt in at Parent → Privacy & help → Share usage analytics. Existing installs and new installs default to off. Development/debug, preview and test builds do not collect events or display the analytics toggle. iOS and web use a no-op provider because this repository only configures an Android Firebase app.

## Activation status — December 11, 2026

After the owner's explicit approval, the Google Analytics terms were accepted in the Firebase Console using the personal Chrome profile and `cshoosh@gmail.com`. A dedicated `ABC Friends` Analytics account was created with Pakistan as the account location and linked to Firebase project `abc-friends-public`. Firebase visibly confirmed Analytics is enabled and listed the linked Android stream.

- Google Analytics account: `ABC Friends` (`420075412`).
- Google Analytics property: `abc-friends-public` (`569138497`).
- Android stream: `ABC Friends Android` (`16526607381`), package `com.abckids.learning`.
- [Firebase integration details](https://console.firebase.google.com/project/abc-friends-public/settings/integrations/analytics).
- [Google Analytics property](https://analytics.google.com/analytics/web/#/a420075412p569138497/admin).

All optional account data sharing remained disabled at submission: Google products/services, benchmarking, technical support and account specialists. The project remains on Spark; no billing upgrade or BigQuery link was created. Custom definitions and saved reports below remain to be configured. A fresh ARM64 Android development build and native event delivery were subsequently verified on December 11, 2026, including visible Firebase DebugView receipt, HTTP 204 uploads, and consent-off suppression. See [Android verification results](analytics/ANDROID_VERIFICATION.md) for the artifact, exact scenarios, scope and limitations.

## Provider choice

Keep Firebase + GA4 for this app: Android Firebase is already configured, Analytics has no usage charge, GA4 supports funnel explorations, and BigQuery provides optional SQL reporting (BigQuery usage can incur charges). Adding a second analytics SDK duplicates consent/configuration/data destinations without fixing gaps in event coverage.

PostHog is a credible alternative when product teams want its trends, funnels, paths, retention and SQL workflow in one product. Its React Native SDK supports Expo. Amplitude is another alternative for event-based product analysis and retention. Neither provider automatically removes the privacy work for a children's app. The typed `AnalyticsProvider` boundary keeps replacement possible without changing screens.

Sources: [Firebase Analytics](https://firebase.google.com/docs/analytics), [GA4 funnels](https://support.google.com/analytics/answer/9327974), [Firebase BigQuery export](https://firebase.google.com/docs/projects/bigquery-export), [PostHog product analytics](https://posthog.com/docs/product-analytics), [PostHog React Native](https://posthog.com/docs/libraries/react-native), [Amplitude retention](https://amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-build).

## Events and questions

| Event | Trigger / useful question |
| --- | --- |
| `activity_open`, `activity_resume` | New route visit versus foreground resume. Which activities are used? |
| `activity_engagement` | Incremental foreground seconds, every 30 seconds and on exit. Where is time spent? |
| `activity_exit` | Segment summary: duration, completion/retry/interaction counts, navigation/background reason. Which visits end with little interaction? |
| `activity_select` | Activity tile tapped, tagged `home_grid` or `featured`. Which entry point drives use? |
| `mini_game_open` | Initial or changed mini-game selection. Which individual games are used? |
| `round_complete` | Existing reward action. Which activities produce rewarded rounds? |
| `activity_interaction` | Explore a letter or tap an animal/color/shape. Which exploration screens get interaction? |
| `activity_retry` | Debounced incorrect-response feedback, including Teach Lion and Story Quest. Where are repeated attempts common? |
| `activity_action` | Trace clear/next/case change, story start/path/ending/replay, groove generate/play/stop, confetti, letter video open, sticker fact open. Which controls are used? |
| `content_locked` | Explicit locked-content/premium-banner tap. Where do families encounter access limits? |
| `parent_screen_open` | Fixed parent/gate/privacy routes, with no URL parameters. Which parent tools are visited? |
| `parent_gate_action` | Hold started, cancelled or unlocked. Where does gate navigation stop? |
| `purchase_flow` | Offer ready/unavailable/error; purchase start/success/pending/cancel/error; restore start/success/empty/error. Where does billing stop? |
| `preference_change` | Changes to language/voice/music/effects, projecting only approved values. Which settings do families choose? |
| `reward_earned` | Star or newly earned sticker, without sticker name or lifetime totals. Are rewards being earned? |
| `resource_load` | Story media batch ready versus fallback and elapsed seconds. Is remote media loading usable? |

All events contain a catalog `activity_id`. Optional common context is `language` (`en`, `ur`, `ko`, `ar`) and `access_tier` (`free`, `trial`, `premium`); it is explicitly projected rather than copying store state. An explicit locked tap keeps its catalog `source_activity` in memory for up to 10 minutes so subsequent gate, parent and billing stages can be attributed; it clears on a consent transition and is never persisted by our code. No custom child/user ID is assigned. Firebase's standard opted-in app/session events support retention reporting without another persistent identifier added by this app.

The exit interaction count includes recorded exploration/actions, retries, reward completions and explicit discovery/lock taps; it is not a count of every physical touch.

A round is the existing reward unit: a matched pair, a tracing completion, a game round, a lesson pack or story completion as implemented. Retry counts are feedback attempts, not a validated learning score or per-question accuracy measure. Story Maker aliases Story Quest, but its route is reported as `story_maker`. A visit to an exploration screen can have no rewarded round while still being useful; `outcome=no_completion` is descriptive, not proof of abandonment.

An activity exit summarizes one foreground segment. Resuming creates `activity_resume`, not another open. Summing `activity_engagement` gives active time; summing that together with exit duration would double count. Force-killing can lose up to the final checkpoint interval; there is no guarantee that the OS delivers a background callback. Each emitted duration is capped at one hour. Unknown routes, query parameters and arbitrary activity/action/setting values are rejected. Rapid identical action taps within 400ms are collapsed. The initial onboarding flow happens before opt-in, so it is deliberately not reconstructed or uploaded later.

## View reports

1. In [Firebase Console](https://console.firebase.google.com/project/abc-friends-public/analytics), verify Google Analytics is enabled and linked to this project's Android app. The code change does not create or change a remote Analytics property.
2. In the linked Google Analytics property, register `activity_id`, `source`, `source_activity`, `action`, `language`, `access_tier`, `outcome`, `exit_reason`, `setting`, `setting_value`, `reward_type`, `resource`, and `status` as event-scoped custom dimensions. Register `duration_seconds` as a custom metric with seconds as the unit, and `completion_count`, `retry_count`, `interaction_count` as numeric metrics. These custom definitions apply to newly processed data.
3. In Explore, compare event counts for `activity_open` / `mini_game_open` by `activity_id` to see popular activities. Sum `duration_seconds` filtered to `activity_engagement` for foreground time; compare `round_complete` to opens for engagement. These ratios are descriptive, not a strict completion funnel: a child can complete several rounds per visit.
4. Compare with the full catalog below to identify activities with zero opens. Analytics does not create zero rows automatically. Results represent consenting installations only; lack of events does not prove lack of use among all families.

Learning route IDs: `home`, `play`, `learn`, `tracing`, `animals`, `matching`, `colors_shapes`, `mini_games`, `stickers`, `counting`, `animal_homes`, `memory`, `find_letter`, `daily_adventure`, `animal_band`, `teach_lion`, `story_quest`, `story_maker`, `celebrate`.

Mini game IDs: `balloon_pop`, `animal_match`, `first_letter`, `color_pop`, `shape_hunt`, `count_stars`, `animal_puzzle`, `letter_bubbles`.

## Reports to save in GA4

- Usage by activity: opens, resumes, distinct installations and foreground seconds, split by language/access tier.
- Discovery: `activity_select` source → `activity_open` → `round_complete`, matching activity ID.
- Visits: exit summaries by activity, including interaction/retry counts; inspect exploration separately from reward-based games.
- Billing: `content_locked` → gate unlocked → parent Premium view → purchase `start` → `success`. Closed GA4 funnels follow installation sequences, not raw event-count ratios. Use RevenueCat/Play for financial totals; custom `purchase_flow` is a UX status event, not a second revenue purchase event.
- Return use: GA4 retention/cohorts or the observed-installation D1/D7 SQL below. A shared device is one installation, not one child.
- Reliability: story `resource_load` ready/fallback rates and elapsed time; offer errors/cancellations versus verified successes.

Ready-to-edit BigQuery queries: [activity and mini-game usage with zero rows](analytics/activity-usage.sql) and [observed installation D1/D7 retention](analytics/retention.sql). Replace the dataset name and supply the documented date parameters. These queries are templates and have not been executed against a live dataset. BigQuery export must be enabled before events are available there. No BigQuery link, paid resource or remote dashboard has been created by this code change.

## Production-only build policy

| Build configuration | Native collection |
| --- | --- |
| Missing/unknown `APP_ENV` | Permanently disabled |
| `APP_ENV=development`, `preview`, or `test` | Permanently disabled, including release-mode QA APKs |
| `APP_ENV=production` + debug build | Permanently disabled |
| `APP_ENV=production` + non-debuggable `release` build | Available only after parent opt-in |

The runtime also requires `__DEV__ === false` and `Constants.expoConfig.extra.appEnvironment === 'production'`. The provider denies consent, disables collection, clears local SDK analytics and drops direct event calls in excluded builds, even if an old saved parent preference is true. Android's manifest kill switch is resolved per build type by `plugins/withProductionAnalytics.js`, so automatic Firebase events are blocked before JavaScript starts. `NODE_ENV=production` alone never enables analytics: preview bundles also use that setting.

Keep the environment consistent during native prebuild and JS bundling. For the local Play production build, configure the existing upload signing environment and run:

```sh
export APP_ENV=production
npx expo prebuild --platform android --clean
cd android
./gradlew :app:bundleRelease
```

For a release-mode QA APK use `APP_ENV=preview` for both prebuild and Gradle. If using optional EAS build profiles, set `APP_ENV` explicitly in the corresponding profile environment (`production` for store production, `preview`/`development` for testing); missing configuration safely keeps analytics off. EAS remains optional.

The native gate requires a fresh native build. Previously built APKs do not acquire new manifest restrictions from JavaScript updates. The earlier ARM64 DebugView verification APK/report records behavior before this policy; do not distribute that historical build for further analytics testing.

Tests verify the runtime environment/consent policy and native Gradle manifest matrix. Do not re-enable collection in a development/preview build to send synthetic QA data into this production property. Custom definitions and report configuration remain independent of this collection policy.

Before publishing, update Play Data Safety and the hosted privacy policy to match optional Firebase usage analytics. Policy source copies are in this repository.

## Privacy and failure behavior

In excluded builds the SDK is permanently deactivated. Production release builds start with native collection disabled until opt-in. Explicit parent opt-in enables analytics storage only; ad storage, ad user data and ad personalization remain denied. Android advertising ID permission/collection and SSAID collection are disabled. iOS is configured without advertising ID support for future native configuration. No child/user ID or user properties are set by our code.

Firebase processes a pseudonymous app installation identifier and basic device metadata; this is not anonymous analytics. Saved learning progress and profiles remain local. Session replay, tap coordinates, screen text autocapture, advertising audiences and ad consent are not enabled. Withdrawal drops queued app events, disables native collection and resets local SDK analytics data. Previously received Google data is not retroactively deleted. A progress reset preserves parent preferences, including consent. Native SDK buffering handles temporary offline delivery after opt-in; our service does not retain a second event queue on disk. SDK failures are swallowed so learning and reward saves remain available.

References: [Expo Router screen tracking](https://docs.expo.dev/router/reference/screen-tracking/), [React Native Firebase Analytics](https://rnfirebase.io/analytics/usage).

## Basic counts and consent invitation

The separate first-party basic counter path works independently of Firebase consent. It uses the same production-only policy and sends no installation identifier. Firebase remains off until an explicit adult choice behind the parent gate. A once-only onboarding invitation and a quiet parent-dashboard invitation for existing users lead to a review screen; skipping never blocks play and prevents repeated prompts. See [BASIC_METRICS.md](BASIC_METRICS.md) for schema, retention, reports, limitations and deployment status.
