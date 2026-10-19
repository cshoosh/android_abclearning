# App TTS review captures

These are QuickTime microphone recordings of the Android emulator while ABC Friends was foregrounded. The review page plays these captured files and does not synthesize speech in the browser. English is shown as text references.

## Captures

- `urdu-alphabet-37-letters.m4a` — all 37 Urdu learning letters and example words.
- `korean-alphabet-A-Z.m4a` — the app's Korean examples for English A–Z.
- `urdu-chiriya-suspect-segment.m4a` — isolated Chay / چڑیا sample flagged by speech recognition for closer listening.
- `urdu-activity-intros.m4a` and `korean-activity-intros.m4a` — activity opening prompts from the app.
- `urdu-counting-correct-answer.m4a` and `korean-counting-correct-answer.m4a` — three-count feeding rounds, including completion speech.
- `urdu-animal-homes-correct-answer.m4a` and `korean-animal-homes-correct-answer.m4a` — one correct habitat answer in each language.
- `urdu-find-letter-answer-feedback.m4a` and `korean-find-letter-answer-feedback.m4a` — one wrong answer followed by the correct answer in Find the Letter.
- `urdu-settings-voice-test.m4a` and `korean-settings-voice-test.m4a` — short captures of the translated “Hello! Let’s learn together.” voice check.

See [PRONUNCIATION-ANALYSIS.md](PRONUNCIATION-ANALYSIS.md) for the ASR comparison and confidence levels.

## Device check and limits

The app's voice check reported that Urdu and Korean speech started. Google Text-to-Speech is installed on the emulator, but offline pack installation is unconfirmed: the Android TTS settings screen was unavailable, and the voice-data check activity returned to the app when opened from the shell.

These captures cover the alphabet, activity openings, and some answer feedback. Every dynamic game outcome and letter/word sample is not individually captured. Urdu/Korean ASR is an imperfect pronunciation signal, especially for Urdu; the report separates likely problems from inconclusive results.
