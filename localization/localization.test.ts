import { isRTL, speechLocale, translateColorShapeName, translateLearningWord, translateText } from '.';
import { alphabet, animals } from '../data/content';
import { getLearningLetters } from '../data/learningLetters';
import { createCountRounds, createAnimalHomeRounds, homeChoices } from '../data/playActivities';
import { createMiniGameRound, miniGames } from '../domain/miniGames';
import { colorsAndShapes } from '../data/content';
import { getColorShapeFact } from '../data/colorShapeFacts';
import { getStickerFact } from '../data/stickerFacts';

describe('language support', () => {
  it('keeps English as the safe fallback and translates Urdu interface strings', () => {
    expect(translateText('Animal Homes', 'en')).toBe('Animal Homes');
    expect(translateText('Animal Homes', 'ur')).toBe('جانوروں کے گھر');
    expect(translateText('🎵  Music', 'ur')).toBe('🎵  موسیقی');
    expect(translateText('A newly added English label', 'ur')).toBe('A newly added English label');
  });

  it('translates dynamic prompts and preserves the English learning word alongside Urdu', () => {
    expect(translateText('Can you feed Lion?', 'ur')).toContain('شیر');
    expect(translateText('Tap 3 bananas!', 'ur')).toContain('3');
    expect(translateLearningWord('Apple', 'ur')).toBe('سیب');
    expect(translateLearningWord('Cat', 'ur')).toBe('بلی');
    expect(translateText('Pop the balloon with the letter Z', 'ur')).toContain('Z');
    expect(translateText('Tap the lowercase letter for A', 'ur')).toContain('A');
    expect(translateText('Tap the animal called Fox', 'ur')).toContain('لومڑی');
  });

  it('covers home, sticker, activity, and parent status copy that was previously missed', () => {
    for (const text of [
      'Language',
      'Eight changing mini-games',
      'Which letter starts this word?',
      'Which letter starts this animal’s name?',
      'Trace the big letter with your finger to earn a star!',
      'You earned a star! Trace the next letter.',
      'Follow the letter shape. Little lines are okay!',
      'Pick the name of this color',
      'Pick the name of this shape',
      'How many stars?',
      'Choose app language',
      'Close',
      'Opens language choices',
      'Getting our jungle ready…',
      'Finish an activity to earn a star and a sticker reward.',
      'Find B in Find the Letter. Tap it to earn the Bear sticker.',
      'Play Count & Feed for a star and a surprise sticker. Keep playing to collect Lion.',
      'COLLECTED ✓',
      'Turn voice off',
      'ON',
      'OFF',
      'Hear the letter Z',
      '4 stars',
      'That’s Red! 🌈',
    ]) {
      expect(translateText(text, 'ur')).not.toBe(text);
    }
  });

  it('translates every alphabet example word and animal currently in the app', () => {
    for (const item of alphabet) expect(translateLearningWord(item.word, 'ur')).not.toBe(item.word);
    for (const animal of animals) expect(translateText(animal.name, 'ur')).not.toBe(animal.name);
  });

  it('selects a native Urdu alphabet and Urdu example vocabulary in Urdu mode', () => {
    const urduLetters = getLearningLetters('ur');
    expect(urduLetters.length).toBe(37);
    expect(urduLetters[0]).toMatchObject({ upper: 'ا', lower: 'ا', word: 'انار' });
    expect(new Set(urduLetters.map(letter => letter.upper)).size).toBe(urduLetters.length);
    expect(getLearningLetters('en')[0].upper).toBe('A');
    expect(translateText('Learn ABC', 'ur')).toBe('اردو حروف سیکھیں');
  });

  it('keeps Meet companions for native Urdu animal examples and every English letter', () => {
    const urduAnimalExamples = getLearningLetters('ur').filter(letter => letter.animal);
    expect(urduAnimalExamples.map(letter => letter.animal)).toEqual([
      'Goat', 'Butterfly', 'Bird', 'Rabbit', 'Giraffe', 'Lion', 'Parrot', 'Fish', 'Elephant', 'Horse',
    ]);
    expect(urduAnimalExamples.every(letter => letter.animalEmoji)).toBe(true);
    expect(urduAnimalExamples.every(letter => translateLearningWord(letter.animal!, 'ur') !== letter.animal)).toBe(true);
    expect(getLearningLetters('en').every(letter => letter.animal && letter.animalEmoji)).toBe(true);
  });

  it('keeps the G example distinct from its Meet animal and uses zoo animals for Zoo', () => {
    const giraffeLetter = alphabet.find(letter => letter.upper === 'G');
    const zooLetter = alphabet.find(letter => letter.upper === 'Z');
    expect(giraffeLetter).toMatchObject({ word: 'Grapes', emoji: '🍇', animal: 'Giraffe' });
    expect(giraffeLetter?.word).not.toBe(giraffeLetter?.animal);
    expect(zooLetter).toMatchObject({ word: 'Zoo', emoji: '🦁🐘🐒', animal: 'Zebra' });
    expect(translateLearningWord('Grapes', 'ur')).toBe('انگور');
  });

  it('includes Bear, Jaguar, Monkey, and Yak as clearly paired ABC animal words', () => {
    const animalWords = Object.fromEntries(
      alphabet
        .filter(letter => ['B', 'J', 'M', 'Y'].includes(letter.upper))
        .map(letter => [letter.upper, letter.animal]),
    );
    expect(animalWords).toEqual({ B: 'Bear', J: 'Jaguar', M: 'Monkey', Y: 'Yak' });
  });

  it('provides direction and speech metadata for each supported language', () => {
    expect(isRTL('ur')).toBe(true);
    expect(isRTL('en')).toBe(false);
    expect(speechLocale('ur')).toBe('ur-PK');
    expect(speechLocale('en')).toBe('en-US');
    expect(isRTL('ko')).toBe(false);
    expect(speechLocale('ko')).toBe('ko-KR');
    expect(translateText('Choose app language', 'ko')).toBe('앱 언어 선택');
    expect(translateLearningWord('Apple', 'ko')).toBe('사과');
  });

  it('translates Korean activity prompts and feedback through full game rounds', () => {
    for (const game of miniGames) {
      const round = createMiniGameRound(game.id, undefined, () => 0.25, 'ko');
      expect(translateText(round.prompt, 'ko')).not.toBe(round.prompt);
      expect(translateText(round.prompt, 'ko')).toMatch(/[가-힣]/);
    }
    for (const colorOrShape of colorsAndShapes) {
      expect(translateColorShapeName(colorOrShape.name, 'ko')).not.toBe(colorOrShape.name);
    }
    expect(translateText('A! You found it! Great job!', 'ko')).toContain('정말 잘했어요');
    expect(translateText('A. Try another letter!', 'ko')).toContain('다른 글자');
  });

  it('keeps Korean animal home and feeding instructions localized for every content item', () => {
    for (const round of createAnimalHomeRounds()) {
      expect(translateText(`Where does ${round.animal} live?`, 'ko')).toMatch(/[가-힣]/);
      const home = homeChoices.find(choice => choice.id === round.home)!;
      expect(translateText(`Yes! The ${round.animal} lives in the ${home.name}.`, 'ko')).toMatch(/[가-힣]/);
    }
    for (const activity of createCountRounds()) {
      expect(translateText(`Can you feed ${activity.friend}?`, 'ko')).toMatch(/[가-힣]/);
      expect(translateText(`Tap ${activity.target} ${activity.food}!`, 'ko')).toMatch(/[가-힣]/);
      expect(translateText(`Give ${activity.friend} ${activity.target} ${activity.food}`, 'ko')).toMatch(/[가-힣]/);
      expect(translateText(`Hooray! ${activity.friend} is full!`, 'ko')).toMatch(/[가-힣]/);
    }
  });

  it('provides Korean names and facts for every animal, color, shape, and mini-game tab', () => {
    for (const animal of animals) {
      expect(translateLearningWord(animal.name, 'ko')).toMatch(/[가-힣]/);
      expect(getStickerFact(animal.name, 'ko')).toMatch(/[가-힣]/);
    }
    for (const item of colorsAndShapes) {
      expect(translateColorShapeName(item.name, 'ko')).toMatch(/[가-힣]/);
      expect(getColorShapeFact(item.name, 'ko')).toMatch(/[가-힣]/);
    }
    for (const game of miniGames) expect(translateText(game.tab, 'ko')).toMatch(/[가-힣]/);
  });
});
