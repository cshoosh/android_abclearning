# ABC Friends intro video

## Direction

Create a warm, premium-feeling welcome for young children and their grown-ups. Keep the app's soft blue, mint, and yellow palette, friendly animal trio, and gentle pacing. The video runs automatically once on the first onboarding page, with its sound control visible. Feature footage comes from the supplied ABC Friends app preview and promo; the only newly generated video shot is rendered in LTX Desktop.

## Working narration

Hello, little learners! Are you ready for a happy learning adventure? Welcome to ABC Friends, a bright little world where every letter has a new friend to meet. Explore all 26 letters. Hear each letter’s name, find its word, and meet the animal beside it. Trace the big uppercase and little lowercase letters with your finger, one gentle step at a time. When you’re ready, search for a letter, match pairs, explore colours and shapes, and count as you feed your animal friends. Listen to their cheerful sounds and discover a new favourite. Every little try is a win, with bright stars and stickers to celebrate your progress. Come back to try again whenever you like. Tap, trace, listen, and play at your own pace with ABC Friends. Let’s start exploring together!

Narration uses the approved ABC Friends Teacher voice profile, generated locally in ComfyUI with Qwen3-TTS. The source narration is 40.84 seconds; the final mix slows it to 0.78× for a natural child-friendly pace, giving 52.34 seconds of speech.

## Picture plan

| Picture | Approximate duration | Source and direction |
| --- | ---: | --- |
| Meet the friends | 8 sec | LTX 2.5 Fast, image-to-video from the supplied trio reference; 16:9, 540p, 24 fps, gentle character movement, no generated text or audio. The final edit upscales this shot to 1080p. |
| Trace a letter | 26.6 sec | Supplied landscape app preview, with its source audio removed. |
| Discover more | 20 sec | Seconds 4–24 of the supplied ABC Friends promo, with its source audio removed. This covers animal sounds, letter search, colours and shapes, and ends on the star-celebration scene before the store-download ending. |

The final edit is 54.07 seconds at 1920×1080 and 30 fps. It uses soft 0.3-second dissolves, removes source-video audio, slows the generated narration to 0.78×, and ducks the instrumental under the voice. The music fades gently over the final three seconds.

## LTX prompt

Use the supplied ABC Friends trio image as the exact first frame. Create one polished, friendly 3D preschool app intro in a single continuous 8-second shot, 16:9 landscape. Preserve the exact trio: the joyful orange-maned lion front and center holding the ABC blocks, the small grey elephant on the left and cream rabbit on the right, matching their supplied faces, proportions, colours and clean soft 3D app art. The lion gives one gentle wave, the elephant sways happily, and the rabbit makes one tiny cheerful hop before settling. Add a soft pastel sky-blue background with subtle mint and yellow accents and a few gentle star sparkles; leave generous clean space around all three and keep every character fully visible. Use a smooth gentle camera push-in, warm soft studio lighting, high-detail clean rendering and restrained natural motion. No cuts, camera shake, extra animals or props, text, letters, logos, captions, speech, music or sound effects.

## ComfyUI music prompt

Original cheerful, gentle instrumental theme for a preschool alphabet and animal-learning app intro. Match the ABC Friends app theme: soft marimba and wooden xylophone, light pizzicato strings, tiny warm bell accents, and a quiet airy pad. Bright major-key melody, friendly and encouraging, playful but calm, with a steady medium-slow 85 BPM pulse. Keep the arrangement uncluttered and the dynamics even, with no strong drum beat, no abrupt hits, no silence in the middle, and a soft resolved ending. Instrumental only: no voices, lyrics, or speech. Do not imitate or reference any existing song, artist, brand, character, or franchise. Generated locally in ComfyUI with ACE-Step 1.5 as a 54-second stereo MP3 in G major.

## Delivery

- App asset: `assets/videos/abc-friends-app-intro.mp4`.
- LTX source shot: `assets/videos/ltx-abc-friends-mascot-intro.mp4`.
- Voice: `assets/voiceover/abc-friends-intro-narration.mp3`.
- Music: `assets/music/abc-friends-intro-theme.mp3`.
- Final MP4: H.264 video with AAC stereo audio, 48 kHz, approximately 14 MB.
- Mute audio from all supplied video clips before mixing the new voice and music.
- Review the LTX shot, the complete final video, and its first-launch playback in the Android preview before delivery.
