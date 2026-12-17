import bundle from '../story-packs/v2/stories.json';
import { canPlayStory, createStoryClueChoices, getStoryClueWord, getStoryPrompt, isStoryContent, isPremiumStory, type StoryDefinition } from './storyQuest';
import { translateText } from '../localization';

test('the three original stories remain free and the three complete new stories need Premium', () => {
  expect(isStoryContent(bundle)).toBe(true);
  for (const id of ['star', 'shell', 'picnic']) expect(canPlayStory(id, false)).toBe(true);
  for (const id of ['rescue', 'ocean', 'bedtime']) {
    expect(canPlayStory(id, false)).toBe(false);
    expect(canPlayStory(id, true)).toBe(true);
  }
  expect(canPlayStory('unknown', true)).toBe(false);
  expect(bundle.stories.filter(story => isPremiumStory(story.id as StoryDefinition['id']))).toHaveLength(3);
});

test.each(bundle.stories)('$id has two playable paths, a solvable letter question and two complete outcomes', raw => {
  const story = raw as StoryDefinition;
  for (const path of story.paths) {
    const word = getStoryClueWord(story, path.id);
    const options = createStoryClueChoices(word[0]);
    expect(options).toHaveLength(4);
    expect(new Set(options.map(choice => choice.letter)).size).toBe(4);
    expect(options.filter(choice => choice.letter === word[0])).toHaveLength(1);
    for (const language of ['en', 'ur', 'ko', 'ar'] as const) {
      expect(getStoryPrompt(story, 'clue', path.id, null, language)).toContain(word[0]);
      expect(getStoryPrompt(story, 'ending', path.id, null, language)).toBe(story.endingPrompt[language]);
      for (const ending of story.endings) expect(getStoryPrompt(story, 'complete', path.id, ending.id, language)).toBe(ending.text[language]);
    }
  }
});

test('every story field is localized and instructions avoid abstract ending/mission wording', () => {
  for (const story of bundle.stories) {
    const copy = [story.title, story.mission, story.intro, story.challenge, story.endingPrompt, ...story.paths.map(path => path.title), ...story.endings.flatMap(ending => [ending.title, ending.text])];
    for (const value of copy) {
      expect(value.en).not.toMatch(/choose an ending|mission|first letter in/i);
      for (const language of ['ur', 'ko', 'ar'] as const) {
        expect(value[language]).not.toBe(value.en);
        expect(translateText(value.en, language)).not.toBe(value.en);
      }
    }
  }
});

test('invalid or older remote story content cannot remove stories, break choices or add unrecognized stories', () => {
  const clone = () => JSON.parse(JSON.stringify(bundle));
  const nullPath = clone(); nullPath.stories[0].paths[0] = null; expect(isStoryContent(nullPath)).toBe(false);
  const nullEnding = clone(); nullEnding.stories[0].endings[0] = null; expect(isStoryContent(nullEnding)).toBe(false);
  const missing = clone(); missing.stories.pop(); expect(isStoryContent(missing)).toBe(false);
  const unknown = clone(); unknown.stories[0].id = 'outside'; expect(isStoryContent(unknown)).toBe(false);
  const duplicate = clone(); duplicate.stories[1].id = 'star'; expect(isStoryContent(duplicate)).toBe(false);
  const unsolvable = clone(); unsolvable.stories[0].paths[0].clueWord = 'ZOO'; expect(isStoryContent(unsolvable)).toBe(false);
  const untranslated = clone(); untranslated.stories[0].intro.ur = untranslated.stories[0].intro.en; expect(isStoryContent(untranslated)).toBe(false);
});
