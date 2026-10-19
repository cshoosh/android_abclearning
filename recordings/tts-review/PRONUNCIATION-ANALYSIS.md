# Urdu and Korean TTS: recording analysis

## How I checked

I transcribed the QuickTime microphone captures of the Android emulator with two multilingual Whisper models (Small and Large v3 Turbo), then compared the recognized words with the app's intended speech text. This is a useful way to find suspicious words, but it is not a human listening test: the mic adds room sound and Urdu recognition is especially uncertain. Treat the results below as confidence levels, not a final accent rating.

## Urdu

| App example | Expected | ASR result | Assessment |
| --- | --- | --- | --- |
| Chay example, about 58–66 s in `urdu-alphabet-37-letters.m4a` | چڑیا (`chiṛiyā`, bird) | Small: “چلیہ”; Large v3 Turbo: “چھلیا” | **Likely pronunciation problem.** Neither recognizer heard the retroflex ڑ clearly, and both heard a “li/ly” sequence. This matches the reported issue, though human listening is needed to call it definite. The app currently sends `چڑیا` unchanged to TTS; unlike `تتلی` and `پتنگ`, it has no spoken-form hint. Try a marked spoken form such as `چِڑیا`, then recapture this one item to compare. |
| Khay example | خرگوش (rabbit) | Small: close to “فرگوش” | **Needs listening.** One model may be confusing خ / kh with ف / f; this result alone is not reliable enough to diagnose the engine. |
| Daal example | درخت (tree) | Small: “درخم” | **Inconclusive.** The ending differs in ASR, but recognition quality is too weak to separate a TTS issue from a transcription error. |
| Pen example | قلم (pen) | Small: قلم | **Recognized correctly.** |

The app's source maps the Chay card to `چڑیا`, and its spoken-word helper returns that spelling unchanged. Adding pronunciation marks is a focused candidate to test for this word; no source change has been made yet.

## Korean

The full Korean alphabet capture was noisy at the start and Whisper hallucinated repeated words in quiet portions. On the clearer middle and later samples it recognized the Korean examples, including 쿠키, 달걀, 꽃, 포도, 집, 아이스크림, 해파리, 연, 입, 달, 둥지, 오렌지, 피자, 여왕, 장미, 태양, 우산, 바이올린, 물, 실로폰, and 동물원.

I isolated the Train sample from the recording and checked it with both models. Both returned **기차** (the intended Korean word for Train). The earlier whole-track result that sounded like 기자 was a recognition error from the combined/noisy track, not evidence of a TTS mistake.

## Device and pronunciation limits

The app's Urdu and Korean voice checks both reported that speech started. This verifies that the emulator's TTS request produced speech, but does not confirm offline voice-pack installation. The captures and this report do not establish every phoneme by ear; the Chay word is the only clear Urdu suspect from this pass. Other suspicious ASR outputs need a short, clean, isolated recapture and a human listen before changing translations or spoken text.

A short copy of the suspected segment is available as `urdu-chiriya-suspect-segment.m4a` for direct listening.
