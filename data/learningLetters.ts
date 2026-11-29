import { alphabet as englishAlphabet, type Letter } from './content';
import { translateLearningWord, type AppLanguage } from '../localization';

// Urdu has no uppercase/lowercase distinction, so both fields contain the
// same character. Keep a Meet companion when the native example is an animal.
const animalByWord: Record<string, Pick<Letter, 'animal' | 'animalEmoji'>> = {
  'بکری': { animal: 'Goat', animalEmoji: '🐐' },
  'تتلی': { animal: 'Butterfly', animalEmoji: '🦋' },
  'چڑیا': { animal: 'Bird', animalEmoji: '🐦' },
  'خرگوش': { animal: 'Rabbit', animalEmoji: '🐰' },
  'زرافہ': { animal: 'Giraffe', animalEmoji: '🦒' },
  'شیر': { animal: 'Lion', animalEmoji: '🦁' },
  'طوطا': { animal: 'Parrot', animalEmoji: '🦜' },
  'مچھلی': { animal: 'Fish', animalEmoji: '🐟' },
  'ہاتھی': { animal: 'Elephant', animalEmoji: '🐘' },
  'گھوڑے': { animal: 'Horse', animalEmoji: '🐴' },
};

const visualAssetByWord: Record<string, string> = {
  'انار': 'pomegranate', 'آم': 'mango', 'بکری': 'goat', 'پتنگ': 'kite', 'تتلی': 'butterfly',
  'ٹماٹر': 'tomato', 'ثمر': 'fruit-basket', 'جہاز': 'airplane', 'چڑیا': 'sparrow', 'حلوہ': 'halwa',
  'خرگوش': 'rabbit', 'درخت': 'jungle-tree', 'ڈبہ': 'cardboard-box', 'ذہین': 'brain', 'رکشہ': 'auto-rickshaw',
  'گاڑی': 'car', 'زرافہ': 'giraffe', 'ژالہ': 'hail-cloud', 'سیب': 'apple', 'شیر': 'lion',
  'صابن': 'soap', 'ضد': 'stubborn-face', 'طوطا': 'parrot', 'ظرف': 'clay-pot', 'عینک': 'glasses',
  'غبارہ': 'balloon', 'فانوس': 'lantern', 'قلم': 'fountain-pen', 'کتاب': 'storybook', 'گلاب': 'rose',
  'لیموں': 'lemon', 'مچھلی': 'fish', 'ناک': 'nose', 'وردی': 'uniform', 'ہاتھی': 'elephant',
  'یاقوت': 'ruby', 'گھوڑے': 'horse',
};

export const urduAlphabet: Letter[] = [
  ['ا', 'انار', '🍎'], ['آ', 'آم', '🥭'], ['ب', 'بکری', '🐐'], ['پ', 'پتنگ', '🪁'],
  ['ت', 'تتلی', '🦋'], ['ٹ', 'ٹماٹر', '🍅'], ['ث', 'ثمر', '🍇'], ['ج', 'جہاز', '✈️'],
  ['چ', 'چڑیا', '🐦'], ['ح', 'حلوہ', '🍬'], ['خ', 'خرگوش', '🐰'], ['د', 'درخت', '🌳'],
  ['ڈ', 'ڈبہ', '📦'], ['ذ', 'ذہین', '🧠'], ['ر', 'رکشہ', '🛺'], ['ڑ', 'گاڑی', '🚗'],
  ['ز', 'زرافہ', '🦒'], ['ژ', 'ژالہ', '🌨️'], ['س', 'سیب', '🍎'], ['ش', 'شیر', '🦁'],
  ['ص', 'صابن', '🧼'], ['ض', 'ضد', '😠'], ['ط', 'طوطا', '🦜'], ['ظ', 'ظرف', '🏺'],
  ['ع', 'عینک', '👓'], ['غ', 'غبارہ', '🎈'], ['ف', 'فانوس', '🏮'], ['ق', 'قلم', '✏️'],
  ['ک', 'کتاب', '📚'], ['گ', 'گلاب', '🌹'], ['ل', 'لیموں', '🍋'], ['م', 'مچھلی', '🐟'],
  ['ن', 'ناک', '👃'], ['و', 'وردی', '🧥'], ['ہ', 'ہاتھی', '🐘'], ['ی', 'یاقوت', '💎'],
  ['ے', 'گھوڑے', '🐴'],
].map(([upper, word, emoji]) => {
  return { upper, lower: upper, word, emoji, visualAsset: visualAssetByWord[word], ...animalByWord[word] };
});

export function getLearningLetters(language: AppLanguage): readonly Letter[] {
  return language === 'ur' ? urduAlphabet : englishAlphabet;
}

/** The Learn ABC activity teaches A–Z in every interface language. */
export function getLearnScreenLetters(language: AppLanguage): readonly Letter[] {
  return language === 'ur' ? englishAlphabet : getLearningLetters(language);
}

/** Spoken Urdu letter names and vowel marks help the device voice pronounce examples clearly. */
export function getSpokenLetterName(letter: Letter, language: AppLanguage): string {
  if (language === 'ur' && letter.upper === 'آ') return 'اَلِف مَدّہ';
  return letter.upper;
}

export function getSpokenLearningWord(word: string, language: AppLanguage): string {
  if (language === 'ko' || language === 'ar') return translateLearningWord(word, language);
  if (language !== 'ur') return word;
  if (word === 'پتنگ') return 'پَتَنگ';
  if (word === 'تتلی') return 'تِتلی';
  return word;
}
