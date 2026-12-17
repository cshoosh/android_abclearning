# Release checklist

Latest release submission: [1.0.13 (32), validation and pending rollout checks](releases/1.0.13.md). Production full rollout is submitted; Play shows changes in review with quick checks pending. Live availability is not yet confirmed. The internal testing track remains paused.

- [x] Create Pakistan-only Play one-time products for lifetime Premium; attach standard and launch-price products to RevenueCat `premium_access`; serve the launch product from `default` and keep the standard product in `premium_standard`.
- [ ] Add the Google Play Developer API service-account connection to RevenueCat. The public Android SDK key is configured locally; it must be available to the release build environment.
- [x] Publish version 1 (1.0.0) to the Play internal testing track and include the `home` tester list.
- [ ] Complete a Play-installed test purchase after RevenueCat credentials validate; the web opt-in is confirmed for `cshoosh@gmail.com`.
- [x] Connect the RevenueCat webhook to `https://api.abcfriends.021labs.online/webhooks/revenuecat` and receive a signed sandbox test event with HTTP 200.
- [ ] Test verified one-time purchase, restore, cancel, pending payment, refund/revocation and offline/recovery using license accounts and the internal track. Confirm existing subscribers retain access through their paid period.
- [ ] Confirm target API, Data Safety form, Families declarations and age/content ratings against current Play requirements.
- [ ] Before the next Google Play release, update and verify Play Console's ads declaration, Data Safety form, Families answers and privacy disclosures to reflect that the app no longer serves ads. If ads are added back later, complete Google's consent flow before making ad requests.
- [ ] Review COPPA, GDPR-K and applicable regional child privacy requirements with counsel.
- [ ] Confirm the privacy policy is live at https://abcfriends.021labs.online/privacy with a valid SSL certificate, then send the updated Google Play privacy-policy link for review. Publish the final terms, support contact and instructions for clearing information saved on the device.
- [x] Keep the Stable Audio generation prompts/provenance in asset README files and recheck the vendor's current terms at release time. Stability AI's current commercial-use guidance permits embedding generated music and sound effects in mobile apps, including on the Free plan; no paid plan is required for this use. Users remain responsible for avoiding third-party rights violations.
- [ ] Keep source and license credits for the animal calls and generated audio; see `assets/sounds/README.md`, `assets/music/README.md` and `docs/THIRD_PARTY_NOTICES.md`.
- [ ] Configure Android application ID, signing, store listing, privacy labels/disclosures and tablet screenshots.
- [ ] Test on actual low-cost Android phones/tablets, offline, portrait/landscape, large text and TalkBack.
- [ ] Test onboarding, parent hold gate, content locks, progress persistence, verified lifetime purchase, restore, purchase cancellation and reset.
- [ ] Review app dependencies, licences, accessibility, performance and crash-free behavior before launch.

- [ ] Export `APP_ENV=production` for both clean Android prebuild and production Gradle bundling; keep debug/preview/test builds excluded from Firebase Analytics. Verify production parent opt-in defaults off. Use `APP_ENV=preview` for release-mode QA APKs.

- Before shipping basic operational metrics, confirm the deployed D1 migration + Worker remain healthy. Follow [BASIC_METRICS.md](BASIC_METRICS.md); verify without adding synthetic production counts. Publish the revised privacy policy and update store data disclosures for the actual shipped behavior. A fresh native build is required for the local Android crash-count module.
