import { createMatchingChoices } from './matching';
import { translateLearningWord } from '../localization';
import { createMiniGameRound, miniGames } from './miniGames';
import { createQuantityRound, createEqualPlateRound, createThreePlateRound, createPatternRound, createSortRound, createSoundRound, soundFamilies, tokenId } from './earlyLearning';
import { createAnimalHomeRounds, createCountRounds, createMatchingRounds } from '../data/playActivities';
import { createMemoryDeck } from './memory';
import { animals } from '../data/content';
import { getLearningLetters } from '../data/learningLetters';
import { canAccessMiniGame } from './access';

const locales = ['en', 'ur', 'ko', 'ar'] as const;

test.each(locales)('%s free practice targets and choices stay in starter packs on repeated plays', language => {
  for (let seed = 0; seed < 20; seed++) {
    const random = () => seed / 20;
    for (const game of miniGames) {
      const round = createMiniGameRound(game.id, undefined, random, language, false);
      expect(canAccessMiniGame(miniGames.indexOf(game), false)).toBe(true);
      expect(new Set(round.options.map(option => option.id)).size).toBe(4);
      expect(round.options.filter(option => option.id === round.answerId)).toHaveLength(1);
      if (['balloon-pop', 'first-letter', 'letter-bubbles'].includes(game.id)) {
        const letters = getLearningLetters(language).slice(0, 6);
        expect(letters.map(letter => letter.upper)).toContain(round.targetId);
        for (const option of round.options) {
          expect(letters.some(letter => option.label === letter.upper || option.label === letter.lower)).toBe(true);
        }
      } else if (['animal-match', 'animal-puzzle'].includes(game.id)) {
        expect(animals.slice(0, 6).map(animal => animal.name)).toContain(round.targetId);
        for (const option of round.options) expect(animals.slice(0, 6).map(animal => animal.emoji)).toContain(option.emoji);
      } else if (game.id === 'count-stars') {
        expect(Number(round.targetId)).toBeLessThanOrEqual(5);
        for (const option of round.options) expect(Number(option.id)).toBeLessThanOrEqual(5);
      } else if (game.id === 'shape-hunt') {
        expect(['Circle', 'Square', 'Triangle', 'Star']).toContain(round.targetId);
      } else {
        expect(['Red', 'Blue', 'Yellow', 'Green']).toContain(round.targetId);
      }
    }
  }
});

test('animal homes, matching and feeding share the same six free animal targets across replays', () => {
  const names = animals.slice(0, 6).map(animal => animal.name).sort();
  for (let attempt = 0; attempt < 10; attempt++) {
    expect(createAnimalHomeRounds(undefined, false).map(round => round.animal).sort()).toEqual(names);
    expect(createMatchingRounds(undefined, false).map(round => round.animal.name).sort()).toEqual(names);
    expect(createCountRounds(undefined, false).map(round => round.friend).sort()).toEqual(names);
  }
  expect(createAnimalHomeRounds(undefined, true)).toHaveLength(26);
  expect(createMatchingRounds(undefined, true)).toHaveLength(26);
  expect(createCountRounds(undefined, true)).toHaveLength(26);
});

test.each(locales)('%s starter sounds never drift into paid families or distractors', language => {
  const allowed = soundFamilies[language].slice(0, 3).flat();
  for (let index = 0; index < 30; index++) {
    const round = createSoundRound(language, index, () => 0.9, false);
    expect(round.familyIndex).toBeLessThan(3);
    for (const word of [round.cue, ...round.options]) expect(allowed).toContain(word.id);
  }
  const extended = createSoundRound(language, 3, () => 0.9, true);
  expect(extended.familyIndex).toBe(3);
});

test('free sorting, patterns and memory keep their starter difficulty after unlimited replays', () => {
  for (let index = 0; index < 30; index++) {
    expect(createSortRound(index, () => 0.4, false).bins).toHaveLength(2);
    expect(createSortRound(index, () => 0.4, true).bins).toHaveLength(3);
    const pattern = createPatternRound(index, () => 0.4, false);
    expect(pattern.sequence).toHaveLength(4);
    expect(tokenId(pattern.sequence[0])).toBe(tokenId(pattern.sequence[2]));
    expect(tokenId(pattern.sequence[1])).toBe(tokenId(pattern.sequence[3]));
    const starterDeck = createMemoryDeck(index, false);
    expect(starterDeck).toHaveLength(4);
    for (const card of starterDeck) expect(animals.slice(0, 6).map(animal => animal.name)).toContain(card.name);
    const advancedDeck = createMemoryDeck(index, true);
    expect([6, 8]).toContain(advancedDeck.length);
    for (const card of advancedDeck) expect(advancedDeck.filter(other => card.pair === other.pair)).toHaveLength(2);
  }
  expect(createPatternRound(1, () => 0.4, true).sequence).toHaveLength(6);
  expect(createPatternRound(2, () => 0.4, true).sequence).toHaveLength(6);
});

test('full practice includes extended targets while starter practice cannot reach them', () => {
  expect(createMiniGameRound('first-letter', undefined, () => 0.99, 'en', true).targetId).toBe('Z');
  expect(createMiniGameRound('animal-puzzle', undefined, () => 0.99, 'en', true).targetId).toBe('Zebra');
  expect(createMiniGameRound('count-stars', undefined, () => 0.99, 'en', true).targetId).toBe('10');
});


test.each(locales)('%s animal-matching choices contain one correct starter animal and three eligible distractors', language => {
  const names = animals.slice(0, 6).map(animal => animal.name);
  for (const animal of animals.slice(0, 6)) {
    const targetLetter = language === 'ur' ? translateLearningWord(animal.name, language)[0] : animal.name[0];
    const choices = createMatchingChoices(animal.name, targetLetter, language, false);
    expect(choices).toHaveLength(4);
    expect(new Set(choices.map(choice => choice.id)).size).toBe(4);
    expect(choices.filter(choice => choice.label[0] === targetLetter)).toHaveLength(1);
    for (const choice of choices) expect(names).toContain(choice.name);
  }
});

test('quantity comparisons keep existing free amounts while Premium adds amounts up to ten', () => {
  for (const random of [() => 0, () => 0.5, () => 0.999]) for (let index = 0; index < 30; index++) {
    const free = createQuantityRound(index, random, false);
    const full = createQuantityRound(index, random, true);
    expect(Math.max(free.left, free.right)).toBeLessThanOrEqual(6);
    expect(Math.max(full.left, full.right)).toBeLessThanOrEqual(10);
    const three = createThreePlateRound(index, random);
    expect(new Set(three.counts).size).toBe(3);
    expect(three.counts.every(count => count > 0 && count <= 10)).toBe(true);
    expect(three.counts[three.answerIndex]).toBe(three.most ? Math.max(...three.counts) : Math.min(...three.counts));
    const equal = createEqualPlateRound(index, random);
    expect(equal.counts[equal.smallerIndex]).toBeLessThan(equal.target);
    expect(equal.counts[1 - equal.smallerIndex]).toBe(equal.target);
  }
  expect(createQuantityRound(0, () => 0.999, true).left).toBe(10);
});
