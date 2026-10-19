import * as Speech from 'expo-speech';
import { AppLanguage, speechLocale, translateText } from '../localization';
let latestSpeechRequest = 0;
let availableVoices: Promise<Speech.Voice[]> | undefined;

type SpeechStyle = 'default' | 'encouraging';

async function getUrduVoice(): Promise<string | undefined> {
  availableVoices ??= Speech.getAvailableVoicesAsync().catch(() => []);
  const voices = await availableVoices;
  const urduVoices = voices.filter(voice => voice.language.toLowerCase().replace('_', '-').startsWith('ur-') || voice.language.toLowerCase() === 'ur');
  urduVoices.sort((a, b) => {
    const rank = (voice: Speech.Voice) =>
      (voice.quality === Speech.VoiceQuality.Enhanced ? 2 : 0) + (voice.language.toLowerCase().replace('_', '-') === 'ur-pk' ? 1 : 0);
    return rank(b) - rank(a);
  });
  return urduVoices[0]?.identifier;
}

export function prepareSpeechVoice(language: AppLanguage) {
  if (language !== 'ur') return;
  void getUrduVoice().catch(() => undefined);
}

export function speak(text: string, enabled = true, language: AppLanguage = 'en', style: SpeechStyle = 'default') {
  if (!enabled) return;

  const requestId = ++latestSpeechRequest;
  const phrase = translateText(text, language);
  const isUrdu = language === 'ur';
  const options = {
    language: speechLocale(language),
    rate: style === 'encouraging' ? (isUrdu ? 1.03 : 0.98) : (isUrdu ? 0.9 : 0.82),
    pitch: style === 'encouraging' ? (isUrdu ? 1.3 : 1.24) : (isUrdu ? 1.22 : 1.12),
    useApplicationAudioSession: false,
  };

  // Stop the old utterance immediately. Urdu must wait for voice discovery before
  // speaking: otherwise the first intro can start on the engine's English default.
  void Speech.stop().catch(() => undefined);
  if (isUrdu) {
    void getUrduVoice().then(voice => {
      if (requestId !== latestSpeechRequest) return;
      // Never let Android silently speak Urdu copy with its English default voice.
      if (!voice) return;
      Speech.speak(phrase, { ...options, voice });
    }).catch(() => undefined);
    return;
  }
  if (requestId === latestSpeechRequest) Speech.speak(phrase, options);
}

export type SpeechCheckResult = 'available' | 'unavailable' | 'unknown';

/** Plays a short translated sample and reports native TTS start/error callbacks. */
export function testSpeechVoice(language: AppLanguage): Promise<SpeechCheckResult> {
  return new Promise(resolve => {
    let settled = false;
    const finish = (result: SpeechCheckResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(result);
    };
    const timeout = setTimeout(() => finish('unknown'), 7000);
    const requestId = ++latestSpeechRequest;
    void Speech.stop().catch(() => undefined);
    const playSample = (voice?: string) => {
      if (requestId !== latestSpeechRequest) {
        finish('unknown');
        return;
      }
      if (language === 'ur' && !voice) {
        finish('unavailable');
        return;
      }
      try {
        Speech.speak(translateText('Hello! Let’s learn together.', language), {
        language: speechLocale(language),
        rate: 0.85,
        pitch: 1.1,
        ...(voice ? { voice } : {}),
        onDone: () => finish('available'),
        onError: () => finish('unavailable'),
        });
      } catch {
        finish('unavailable');
      }
    };
    if (language === 'ur') void getUrduVoice().then(playSample).catch(() => finish('unavailable'));
    else playSample();
  });
}
