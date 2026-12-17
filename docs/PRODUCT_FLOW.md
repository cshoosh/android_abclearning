# Product flow

## Child flow

Launch → optional child onboarding → Home → Activity Category → Learning Activity → Reward → Sticker/Progress → Home.

Home also offers a daily three-step adventure: hear the day's letter and word, trace the letter, then find a real-world example together. The letter rotates by local calendar day and completion is saved on-device.

Home groups the library into six categories: Letters & Sounds, Draw & Trace, Numbers & Thinking, Animal World, Stories, and Music & Playground. Daily Adventure has its own Home entry; stars open the Sticker Book.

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

## Free and Premium content packs

Every library activity and practice mode opens for free. Home, featured cards,
category cards, canonical activity routes and legacy routes never gate an entire
activity. Each activity offers complete, repeatable starter play with normal
rewards. There are no play quotas or automatic paywalls between rounds.

Letter activities share the first six letters of their learning alphabet. Animal
exploration, finding, homes, matching, feeding and memory use the same first six
animal friends. Quiz answers and distractors stay inside the chosen pack. The
existing Learn ABC activity still teaches English A–Z in every interface language;
Urdu tracing and letter games keep their Urdu learning alphabet.

Sound Detective offers the first three sound families in each language. Sort &
Pattern offers both two-basket sorting and AB patterns. Memory starts with two
pairs. Color and shape exploration and quizzes offer four items each. Count the
Stars offers 1–5. Premium expands these to all sound families, three-basket sorting,
AAB/ABB patterns, three/four memory pairs, all colors/shapes and counting to ten.

Teach the Lion keeps three starter lessons and six Premium lessons. Animal Band
keeps three free sounds and three Premium sounds. Playground keeps Lion Grove and
Whale Reef free, with Yak Mountain and Alligator Pond as Premium habitats. The original three drawing friends and white paper remain free, as do free drawing,
colors, Undo/Clear, and adult-approved artwork sharing. Cat, Giraffe, Fish and the
sky/garden backgrounds are Premium additions. The original three Story Quest stories
remain complete and free; three bundled Premium stories add hide-and-seek, swimming
home and bedtime play. Every story has two routes and two complete outcomes.
More/Less/Same keeps its original two-plate comparison up to six apples free; Premium
adds comparisons up to ten, most/fewest with three plates, and adding apples to make
two plates equal. Daily Adventure and celebration remain available to everyone.

`domain/contentAccess.ts` holds starter limits and pack descriptions.
`features/activities/ContentPack.tsx` presents the pack selector inside activities.
Starter play works while purchases restore. Only an explicit tap on a Premium
pack opens the parent gate, after restoration has completed. Paid, trial and
reviewer access all use the effective Premium state. Pack, language or access
changes remount gameplay so old rounds cannot leak into the starter pack. The
Premium screen explains content packs in the existing free/Premium accordions.
No saved progress or reward identifiers are cleared or renamed.


Story Quest uses short spoken prompts and concrete actions (for example, “Tap B.”
and “Where does the shell go?”). Its six localized stories are bundled
for immediate offline play; optional media downloads never hold up play. The story
loader validates all supported IDs, paths, endings and language fields before
accepting cached or remote updates. A tap on a paid story goes through the parent
gate. Losing Premium access returns the story view to the free choices and cannot
award a reward through an old callback. Quantity games give one star only after a completed three-round session. Other
activities keep their existing reward IDs and completion rules.

The new bundled story catalog and its optional updates use `story-packs/v2`. The
original `v1` story files and media stay intact for older app releases. New story
updates use a separate content cache; existing image/music downloads remain on
the original media path.
