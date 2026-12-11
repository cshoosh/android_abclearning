# Android Firebase Analytics verification — December 11, 2026

> Historical verification before the production-only analytics policy. Current development/preview/test builds permanently block analytics; this earlier APK must not be used to generate more QA data. See [current build policy](../ANALYTICS.md#production-only-build-policy).

Result: the new Android development build was installed on a dedicated API 36.1 ARM64 emulator. Firebase native SDK events were accepted by Google's backend and appeared in Firebase DebugView for project `abc-friends-public`, property `569138497`, Android stream `16526607381`.

## Build

- Version `1.0.10`, Android version code `29`; ARM64 debug APK, approximately 103 MiB.
- Artifact: `output/builds/abc-friends-1.0.10-analytics-debug-arm64.apk`.
- SHA-256: `1b1a486605e8da43cfbe12e09e3380d0b1b977b1d31ac85b9b3e824ebfa7cd47`.
- Expo clean Android prebuild; Gradle `:app:assembleDebug -PreactNativeArchitectures=arm64-v8a -PreactNativeDevServerPort=8082`, JDK 21.
- Testing used a separate Metro instance on port 8090 so other active emulator work was isolated. This APK is a development client and needs Metro; it is not a signed Play Store AAB.

## Native issue fixed

The existing signing config plugin set `firebase_analytics_collection_deactivated=true`, which permanently overrides runtime opt-in. It now explicitly sets that flag to `false`, including replacing stale manifest entries. Default collection and analytics/ad consent remain disabled in `firebase.json` until parent opt-in.

The Analytics dependency also introduced `android.permission.ACCESS_ADSERVICES_AD_ID`. Advertising ID and Privacy Sandbox ad permissions are now blocked in app config. Inspection of the actual APK with `aapt2 dump permissions` confirmed no `AD_ID` or `ACCESS_ADSERVICES_*` permission remains. Generated native files were produced by Expo prebuild, not hand-edited.

## Native integration scenarios

These were synthetic QA scenarios driven through the running application's real store, router and analytics service using the React Native development inspector. They exercised the installed native Firebase SDK and actual route/lifecycle listeners. They were not a manual tap-through test of every screen/control. No production test hooks or fabricated child profile were added.

| Scenario | Observed result |
| --- | --- |
| Saved consent off, visit Learn | Zero custom app events in native measurement logs |
| Parent opt-in through persisted store setting | Native analytics storage granted; ad storage and ad user data denied |
| Learn interaction, navigate to Find Letter | `activity_interaction`, incremental `activity_engagement`, `activity_exit`, `activity_open` with catalog IDs |
| Retry and existing reward action | `activity_retry`, `round_complete`, star and sticker `reward_earned`; no letter/answer field sent |
| Language changed English → Urdu | `preference_change`; subsequent events had `language=ur` |
| Open Mini Games | `activity_open` with `mini_games`; initial `mini_game_open` with `balloon_pop` |
| Send app to launcher and return | Background exit reported 4 foreground seconds; after about 26 seconds away, `activity_resume` appeared without another activity open or counting background time |
| Parent opt-out | Native measurement disabled, analytics storage denied and local analytics reset |
| Navigate/retry/reward again after opt-out | Zero custom app events in a fresh post-withdrawal native log window |

Ten custom event types were observed natively: `activity_open`, `activity_resume`, `activity_engagement`, `activity_exit`, `activity_interaction`, `activity_retry`, `round_complete`, `reward_earned`, `mini_game_open`, `preference_change`. Other event families (billing/parent gate/story-media/locked-content/discovery) retain automated coverage, but were not all exercised as live UI flows in this run. No real purchase was made; Google Play billing is unavailable on this unsigned-in test emulator.

## Backend receipt

- Native measurement remote config succeeded with HTTP 200.
- Eleven successful measurement uploads returned HTTP 204 in the captured pre-withdrawal log.
- Firebase DebugView visibly showed activity opens, engagement, exits, retry, round completion and rewards. Opening the received `round_complete` event confirmed `activity_id=find_letter`, `access_tier=free`, and `language=en`.
- DebugView also showed `non_personalized_ads=1` and zero error events in the inspected stream.
- Initial emulator Google Play services requests encountered transient `ERR_CONNECTION_RESET`. Connectivity recovered after device/service reinitialization. A temporary local CONNECT proxy was tested without TLS interception; it was removed. Successful native uploads were confirmed with the emulator's proxy disabled.

Sanitized event parameters and consent-off event counts are retained in [the verification data](android-verification-2026-12-11.json). Raw logcat files were temporary and are not included in the deliverable. No child nickname, avatar, answer, trace coordinates, reviewer code or purchase receipt was included in the inspected custom event payloads.

The emulator was left opted out. Firebase debug mode, temporary proxy/reverse port, test Metro server and dedicated headless emulator were shut down after verification. Other emulator sessions were left running.
