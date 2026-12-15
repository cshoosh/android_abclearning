# Product flow

## Child flow

Launch → optional child onboarding → Home → Activity Category → Learning Activity → Reward → Sticker/Progress → Home.

Home also offers a daily three-step adventure: hear the day's letter and word, trace the letter, then find a real-world example together. The letter rotates by local calendar day and completion is saved on-device.

Home groups the library into six categories: Letters & Sounds, Draw & Trace, Numbers & Thinking, Animal World, Stories & Feelings, and Music & Playground. Daily Adventure has its own Home entry; stars open the Sticker Book.

Letter Hunt has a single listen-and-tap experience, without Letters/Balloons tabs. Legacy Balloon Pop links redirect to Letter Hunt. Letter/animal matching uses Match the Friend. Teach the Lion includes First Letter practice. Colors & Shapes groups exploration, Color Pop and Shape Hunt; Numbers groups Count & Feed and Count the Stars. Mini Games is now a compatibility redirect, and Story Maker redirects to Story Quest. Animal Puzzle is presented as Find the Animal while keeping its historical reward ID. Premium access and stored progress are preserved.

Onboarding has three short steps: welcome, optional animal buddy, and voice setting. No account or child name is required.

## New early-learning activities

- Letters & Sounds → Sound Detective: hear a cue word, listen to picture names, and choose a different word with the same initial sound. Each language uses its own sound families; Korean matches initial syllables. There are no written-letter clues or microphone recordings. Device voices provide speech; the screen offers caregiver help if sound is unavailable.
- Numbers & Thinking → Sort & Pattern: tap a color/shape basket for each piece, or complete a repeating AB, AAB or ABB pattern. Shape sorting varies color and color sorting varies shape.
- Numbers & Thinking → More, Less, Same: compare Lion’s plate with Rabbit’s plate, choose the quantity relationship, and tap either plate to hear its count. Each session includes more, less and equal with one to six apples.

These activities work offline, include English/Urdu/Korean/Arabic instructions and accessibility labels, and award one star after three completed rounds. Wrong answers keep the current challenge available; rapid duplicate taps do not award extra stars. Analytics use only fixed activity IDs; release the updated metrics allowlist with the app.

## Parent flow

Home → Parent Gate (press and hold for 3 seconds) → Parent Dashboard → Premium → Purchase / Restore → Settings / Progress.

Parent-only routes also check the in-memory gate state. Leaving the parent area locks it again. Google Play purchases use RevenueCat server-side verification and entitlement sync; a missing or inactive entitlement never unlocks Premium.

## Purchase flow

Parent Gate → Premium Screen → One-time Store Product → Purchase → verification → lifetime entitlement enabled → app content unlocked.

The app loads the lifetime product and localized one-time price. Google Play Billing presents a single charge and RevenueCat verifies the transaction and entitlement before Premium unlocks.

## Restore flow

Parent Gate → Restore Purchase → verify existing purchase → update entitlement → unlock Premium.

Restore queries the current Google Play account through RevenueCat and enables Premium only when the `premium_access` entitlement is active. Previously purchased subscriptions continue to use this entitlement until their paid access ends.

## Activity loop

Activities work offline. A completed play action adds one star, a local activity completion and (when available) an animal sticker. Repeated taps in a completed challenge do not repeatedly award stars until the next round.

## Free and Premium learning access

The free library keeps a usable learning loop: the first six letters and tracing,
first six animal friends, Letter Hunt, Match the Friend, basic Colors & Shapes
and Color Pop, Count & Feed, More, Less, Same, Daily Adventure, celebration,
Story Quest, and the existing starter Lion lessons, Animal Band sounds and
playground habitats. Existing limits within starter activities stay in place.

Premium adds whole activities for deeper practice: Sound Detective (sound
awareness), Sort & Pattern (classification and sequences), Memory Match,
Animal Homes, Letter Bubbles and Find the Animal. First Letter, Shape Hunt and
Count the Stars are Premium practice modes alongside their free starter families.
This keeps basic exploration and quantity comparison accessible while giving
Premium distinct learning activities and extra practice.

`domain/activityAccess.ts` is the shared whole-activity policy for library cards,
featured cards, practice metadata and route guards. Locked routes wait for local
hydration and purchase restoration, then send free users through the parent gate;
gameplay stays unmounted until access is allowed. Paid, trial and reviewer access
all use the existing effective Premium state. No saved progress is cleared.
