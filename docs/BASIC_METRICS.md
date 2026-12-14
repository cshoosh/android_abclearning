# Basic operational metrics and optional sharing

Android production builds have two independent paths. `APP_ENV=production` and a non-development bundle are required for either. Preview, debug, development and test builds send neither. Web and iOS currently send neither.

## Basic path: no Firebase SDK or installation ID

The first-party `/metrics` Worker accepts bounded counter batches only: app opens, activity opens/completions, coarse JS fatal/nonfatal errors, native process crashes/ANRs, storage errors and story-content request failures. Catalog IDs are shared with detailed analytics; arbitrary labels, query strings, profile data, answers, exception messages and traces are rejected. No language, access tier, version, device model, exact event timestamp, cookie, user ID or persistent installation ID is sent.

The local SQLite queue is capped at 1,000 per bucket and expires after seven days. It flushes every minute while mounted and on backgrounding, with an eight-second network timeout and exponential retry backoff. New increments survive in-flight acknowledgements. Storage/network failures in the metrics system never interrupt play or recursively count themselves.

D1 stores only `(UTC day received, metric, total)`. Ingestion uses an atomic batch of UPSERTs. There are no raw event tables or public read endpoints. Daily scheduled pruning retains at most 90 UTC dates in the active table. Cloudflare may retain database recovery backups according to its own service settings; these contain aggregate totals only.

Cloudflare necessarily processes network metadata for delivery. Per-source approximate abuse limiting uses a minute-rotating hash of the edge IP and retains no IP in D1. Worker observability/request logging is disabled; no body or exception is logged by this code. This is data minimization, not a promise that a network provider never processes an IP address or a legal determination for every country.

Counts are approximate: retries after a lost response can duplicate counts, offline expiry/process termination can lose counts, public clients can spoof them, and a single child can open/complete an activity repeatedly. They cannot measure unique children, installations, retention or per-child learning. JS fatal and native process-crash buckets may overlap; do not sum them as distinct crashes.

Native exits are counted on the next launch using Android `ApplicationExitInfo` (Android 11/API 30+), main process only, up to the last 32 exits and seven days. Initial launch or a transition from a preview/debug session establishes a baseline. No stack/trace files are read. Older Android still has best-effort JS and handled error counts. Early startup failures, unreported OS exits, and crashes with no subsequent launch can be missed.

## Friendly invitation and adult choice

- After choosing a friend, new production Android installs see one optional invitation. `Review sharing` opens the existing parent gate; `Not now` immediately continues play.
- Existing installations see one inline invitation on the parent dashboard, with no timed or recurring popup.
- Opening or dismissing the invitation persists `analyticsInvitationSeen`; accepting/declining persists an explicit choice. Resetting learning progress preserves these settings. There is no reward, paywall, countdown or preselected permission.
- The actual detailed-sharing screen is protected by `ParentPage`. Only the parent-unlocked store action can enable consent. Review alone never enables it. Opting out disables the detailed controller immediately.
- Privacy & help always retains the switch for production Android. Detailed Firebase events remain disabled by default and retain the existing ad-storage/ad-personalization denial. Basic counts do not depend on this switch.

## Operational reports

Access requires authenticated Cloudflare tooling, not an app token:

```sh
cd api
npx wrangler d1 execute abc-friends-metrics --remote --command "SELECT day,metric,count FROM daily_metrics ORDER BY day DESC,metric"
npx wrangler d1 execute abc-friends-metrics --remote --command "SELECT metric,SUM(count) AS total FROM daily_metrics WHERE day >= date('now','-6 days') GROUP BY metric ORDER BY total DESC"
```

## Deployment and release status

The Worker and D1 migration were deployed on December 11, 2026. The production binding is `abc-friends-metrics` (`30a4c103-a442-4d53-9770-787c8cd4c1ec`) in APAC. Worker version: `9db6db98-fbf4-48a8-823b-9b8515edd37f`. The active API is `https://api.abcfriends.021labs.online/metrics`, with logging disabled and daily pruning scheduled at 03:17 UTC.

The mobile changes require a new native Android release. The revised privacy policy was published and verified on December 11, 2026. Updated Play Data Safety, ads and advertising-ID declarations are saved for review alongside the mobile release. Missing backend bindings fail closed with 503; bounded queued counts can retry.

For a future fresh environment, the setup sequence is:

```sh
cd api
npx wrangler login --scopes account:read user:read workers:write workers_scripts:write workers_routes:write zone:read d1:write
npx wrangler d1 create abc-friends-metrics
# Put returned database_id into wrangler.jsonc.
npx wrangler d1 migrations apply abc-friends-metrics --remote
npm test
npm run deploy
```

Only use local/test D1 for synthetic requests. Verify production health and binding status without adding QA counts to production. Build the production app with the existing signed local-release workflow and explicit `APP_ENV=production`. The added native module requires a new native build; an OTA-only update does not add native crash counting.

## Verification, December 11, 2026

- App service/consent/localization regression tests, TypeScript and ESLint run with this change.
- Android preview debug APK compiled successfully, including the local Expo crash-count module (`:app:assembleDebug`, arm64-v8a). It is not a production release or a live Firebase test.
- Local Worker + actual local D1: two batches returned 204 and added totals; an extra installation-ID field returned 400 and added nothing. Automated backend tests also cover schema rejection, rate limiting, database failure and scheduled pruning.
- Production Worker deployed and database migration applied. Live health/method/schema checks and an authenticated empty-table query verified deployment without adding QA counter rows.

## Private dashboard

The owner can now view the same aggregates at https://abcfriends.021labs.online/dashboard using Google Sign-In and a server-issued `dashboard_admin` custom claim. The reporting API also restricts access to the configured owner UID. See [ANALYTICS_DASHBOARD.md](ANALYTICS_DASHBOARD.md) for session handling, claim revocation, reporting dates and deployment.
