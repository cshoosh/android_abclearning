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
