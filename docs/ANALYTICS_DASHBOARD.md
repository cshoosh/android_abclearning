# Private aggregate dashboard

Live page: https://abcfriends.021labs.online/dashboard

The existing domain is **abcfriends** (plural). No DNS or Cloudflare proxy changes were required. The static sign-in page is on the current Firebase Hosting site. Counts come from the separate Cloudflare Worker at `GET /admin/metrics?days=1|7|30|90`.

## Access boundary

- Firebase Authentication Google Sign-In requests only identity/profile/email scopes. No Gmail, Drive or administrative Google API access is requested by the web page.
- The owner's Firebase user has the boolean custom claim `dashboard_admin: true`. Claims are assigned through privileged operator tooling, never by the web client or a public endpoint.
- Every reporting request verifies its Firebase ID token using `jose`, Google's fixed public JWKS endpoint and RS256. Verification checks the exact Firebase issuer and project audience, expiration, issued-at, subject and authentication time. No JWT-provided key URL is trusted.
- Access additionally requires the configured owner UID, a verified email and `firebase.sign_in_provider === 'google.com'`. A claim on another user's token does not grant access. Google access tokens, Google ID tokens, custom-provider tokens, invented headers and unsigned/modified JWTs do not qualify.
- The Worker has no service-account private key, CLI token or Firebase Admin SDK credential. JWT verification only requires public signing keys. D1 access uses the existing server-side Worker binding.
- `DASHBOARD_ORIGIN` limits browser CORS to the live dashboard. CORS is not the authorization mechanism: direct requests without Origin still require the admin token.
- Report responses use private/no-store and never log tokens or return auth claims/user records. There are no reporting write operations.

## Browser session

Only Firebase App/Auth modules are loaded; Firebase Analytics is not initialized on the dashboard. Authentication persistence is explicitly in-memory. Tokens/refresh tokens are not written by this app to localStorage, URLs, CSV files or logs. Reloading or closing the page ends the in-memory session; the user can sign in again through Google. Refresh counts and date filters do not reload the page.

Signing out clears rendered counts and cancels pending requests. Request revisions prevent stale results from being rendered after a sign-out or date change. DOM rendering uses textContent rather than injected HTML for user/data strings.

The dashboard has a restrictive Content Security Policy, no-index/no-follow, no-referrer, X-Frame-Options DENY, frame-ancestors none and private/no-store headers. Dashboard-specific COOP/COEP settings permit Firebase's OAuth popup/iframe handshake; the learning web app's existing SQLite isolation headers are preserved outside this path.

## Claim administration and revocation

The operator script reuses the **local Firebase CLI login** for cshoosh@gmail.com; it checks for an existing, verified Google-linked owner and preserves unrelated claims. It does not create/download a service-account key or expose a token. It depends on Firebase CLI's internal auth helper (tested with 15.5.1), so recheck it after CLI upgrades.

```sh
node api/scripts/set-dashboard-admin.cjs inspect
node api/scripts/set-dashboard-admin.cjs grant
node api/scripts/set-dashboard-admin.cjs revoke
```

New claims appear on the next token issue/refresh. The dashboard requests a fresh token at sign-in. Removing a Firebase claim or disabling a user does not retroactively invalidate already issued ID tokens in this offline verifier: they remain usable until expiry (normally up to one hour). For an immediate block, clear/change `DASHBOARD_ADMIN_UID` in `api/wrangler.jsonc` and redeploy the Worker. `DASHBOARD_AUTH_NOT_BEFORE` can invalidate sessions authenticated before a specified Unix timestamp; it is useful when requiring a fresh Google login, and is not a substitute for removing the claim when revoking the role.

The role only authorizes this read-only counter endpoint. It grants no Firebase/Google Cloud console, Firestore, Storage, service-account impersonation or app purchase privileges. No child or mobile-app accounts were introduced.

## Reports

The dashboard shows app opens, activity opens, completions, an activity table with zero-use rows, per-category errors and a daily trend with an accessible table. It supports 1/7/30/90-day UTC ranges, activity search, refresh and English/Urdu/Korean/Arabic. Dates are **UTC ingestion dates**, including delayed offline batches. Counts remain approximate; native/JS crash buckets can overlap and are not unique users, devices or crashes. No synthetic production counter data was added for dashboard verification.

## Build and deployment

```sh
npm run build:dashboard
npm run typecheck
npm run lint
npm test
npm --prefix api test
cd api && npm run deploy
```

`npm run build:web` includes the dashboard build. Dashboard strings come from the shared localization catalog; `localization/dashboard.test.ts` independently checks static HTML/rendering-wrapper copy and generated source parity.

To publish only the dashboard while preserving the currently deployed site:

```sh
node scripts/publishDashboard.cjs             # prepare a finalized version, no live release
node scripts/publishDashboard.cjs --publish   # publish only dashboard file changes
```

The publisher reuses all current asset hashes/configuration, updates only `/dashboard/*` and its security headers, refuses uploads of unknown existing assets, and checks for a concurrent release before publishing. Firebase Hosting release rollback can restore the previous version. Keep production counter ingestion and the RevenueCat webhook working when deploying changes.

## Google Analytics reports (December 14, 2026)

The dashboard also offers a separate **Google Analytics · opt-in only** section: active users, sessions, event totals, engagement minutes, the top 100 event names and a daily trend/table. The existing range filter controls both sources. Basic counters are never added to GA totals; GA user metrics describe opted-in app installations rather than unique children. Range-wide active users come from a dedicated summary query, not a sum of daily active users.

After the existing admin sign-in, **Connect Google Analytics** requests only `https://www.googleapis.com/auth/analytics.readonly` using Firebase Google reauthentication. The Google access token is kept in memory, associated with the current Firebase UID, and conservatively expires locally after 50 minutes. Sign-out clears it. Reconnecting is needed after a page reload or token expiry. The existing basic counters continue to work without this Google reporting permission. No Google refresh token or service-account key is stored in the browser, Worker secrets or D1.

`GET /admin/google-analytics?days=1|7|30|90` requires the same verified Firebase token, owner UID and `dashboard_admin: true` custom claim as basic reports, plus the short-lived `X-GA-Access-Token` header. The browser sends that credential only to the app's HTTPS backend; the backend sends it only to Google's fixed Analytics Data API endpoint. It cannot proxy caller-selected properties, streams, URLs or arbitrary queries. Redirects are refused and credentials/errors are not logged. CORS permits the extra header only on the GA reporting route. The role alone is insufficient to read GA: Google also checks the delegated account's Analytics permissions.

The server queries property **569138497**, Android stream **16526607381**, and excludes app version **1.0.10**, used for historical emulator/DebugView QA before the production-only policy shipped in 1.0.11. Current development/preview/test builds still collect nothing. The Analytics Data API was enabled in the existing Firebase/Google Cloud project. Reporting scope is read-only; no custom dimensions, GA property access roles or collection settings were changed.

Google reports use relative calendar dates in the **GA property's time zone**, shown alongside the returned dates, while D1 basic counters continue to use UTC ingestion dates. GA reports can be delayed, thresholded or sampled; the UI marks reporting limits and valid empty results. An access/API/network failure shows a reconnect/error state rather than fabricated zero totals. Activity IDs are not queried as an unregistered custom dimension; the event table works with standard GA dimensions.

The operator must approve the new Google read-only permission before live GA data can load. Granting it does not enable analytics for any family or change parent consent. No synthetic app events are sent during report verification.

The owner completed Google consent on December 14, 2026. Live verification then found a Worker runtime compatibility error: `redirect: "error"` was unsupported by the pinned `2026-10-01` runtime without an additional flag. The reporting fetch now uses `redirect: "manual"` and rejects non-success responses, preserving the rule that credentials are never forwarded to a redirect destination. See [Cloudflare's redirect compatibility documentation](https://developers.cloudflare.com/workers/runtime-apis/request/).

After deployment, live 1/7/30/90-day queries returned valid reports with the property time zone `Etc/GMT-5`. The dashboard correctly displayed empty production-filtered results with zero totals, an empty event table and matching date ranges; basic operational counts continued to load. No processed events currently match this stream/version filter, so live non-zero totals cannot yet be compared. Parser regression tests cover non-zero summary, daily and event values. No synthetic production events were sent. The agent did not bypass Google's unverified-app warning; owner approval does not mean the OAuth client is Google-verified.

## Visual review (December 14, 2026)

Published dashboard UI fixes in Hosting version `sites/abc-friends-public/versions/0026aa9b215719e6`, preserving all other live site assets. Mobile date controls now stay grouped, the account controls avoid broken button labels, RTL headings wrap without clipping, report grids contain table overflow, and the activity list has a bounded scroll area with sticky column headers. Trend charts identify the metric and date endpoints; zero values no longer render as tiny bars. Empty GA reports keep summary totals without an empty chart/table. Refresh retains the report layout with a busy state while new values load.

Visual checks covered desktop, 375px and 320px widths, English/Urdu/Korean/Arabic, sign-in, populated/empty/error reports and activity-search empty results. Populated GA and failure states used isolated local fixtures outside the deployable directory; no synthetic production telemetry or preview authentication code was published. The live signed-in basic report, date filter and mobile overflow checks passed. Reconnecting GA after the deployment reload displayed Google's unverified-app warning again; the warning was not bypassed, and post-deploy GA layout verification used local fixtures. The earlier backend live-report verification remains documented above.
