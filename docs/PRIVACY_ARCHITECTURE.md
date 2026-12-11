# Privacy architecture

## MVP behavior

- Child accounts are never requested. A nickname is not required; an optional avatar and all activity progress stay in local SQLite.
- No precise location, contacts, microphone recordings, camera, social features, chat, behavioral profile, or child-facing external links. Optional Android Firebase Analytics is available only in explicitly marked production release builds and is disabled until a parent opts in behind the Parent Gate. Debug, preview and testing builds permanently deactivate the native SDK and also suppress events in JavaScript. It records catalog navigation, foreground time, interactions, retries, completion and reward counts, language/sound preferences, access tier, parent/billing stages and story-media fallback timing. It never sends profiles, answers, traces, reviewer codes, billing payloads or saved progress. Advertising IDs, ad consent and automatic screen reporting are disabled. Firebase still processes an app installation ID and basic device information; this data is pseudonymous, not anonymous. Revocation stops collection and resets local SDK data, but does not delete previously uploaded events. Firebase Remote Config uses an installation identifier to return the language and campaign settings; Firebase Realtime Database verifies a reviewer-only code using its on-device SHA-256 hash.
- Speech uses the operating system text-to-speech engine. No audio is recorded or uploaded.
- The app has no online account or cloud progress backup. Families can use all learning activities without signing in.
- Google Play processes adult one-time purchase billing; RevenueCat verifies transactions and serves active entitlement status. Neither receives the child's nickname, profile, or learning progress. Premium status is never trusted from local storage.

## Before release

Have counsel review age, regions, data flows and the privacy-policy draft. Verify COPPA, GDPR-K, Google Play Families, and Apple Kids Category requirements for the actual distribution and SDK choices. Publish real privacy/support/terms URLs, explain how families can delete information saved on the device, complete store disclosures, and repeat review after adding any analytics, ads, billing or cloud sync feature.

## Operational counts

A separate Android production-only first-party counter path now records coarse usage/error totals independently of detailed Firebase consent. It never sends saved per-child progress or stable identifiers, and stores daily aggregate totals in D1. See [BASIC_METRICS.md](BASIC_METRICS.md) for provider/network processing, expiry, crash coverage, one-time invitations and deployment status. The in-app and both public policy source files disclose this path; the revised hosted policy was published and verified on December 11, 2026.
