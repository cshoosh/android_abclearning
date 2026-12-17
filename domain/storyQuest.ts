import { translateText, type AppLanguage } from '../localization';
import { shuffled } from './earlyLearning';

export const storyIds = ['star', 'shell', 'picnic', 'rescue', 'ocean', 'bedtime'] as const;
export type StoryId = typeof storyIds[number];
export type StoryLocale = AppLanguage;
export type StoryCopy = Record<StoryLocale, string>;
export type StoryStage = 'library' | 'welcome' | 'path' | 'clue' | 'ending' | 'action' | 'complete';
export type StoryPath = 'boat' | 'bridge';
export type StoryEnding = 'share' | 'tree';
export type StoryDefinition = {
  id: StoryId; character: string; title: StoryCopy; mission: StoryCopy; intro: StoryCopy; challenge: StoryCopy;
  clueWord: string; cluePrompt?: StoryCopy; endingPrompt: StoryCopy;
  paths: Array<{ id: StoryPath; title: StoryCopy; clueWord: string; emoji: string }>;
  endings: Array<{ id: StoryEnding; title: StoryCopy; text: StoryCopy; emoji: string }>;
};
export type StoryPackContent = { version: number; stories: StoryDefinition[] };
export function isPremiumStory(id: StoryId) { return ['rescue', 'ocean', 'bedtime'].includes(id); }
export function canPlayStory(id: string, premium: boolean): id is StoryId {
  return storyIds.includes(id as StoryId) && (premium || !isPremiumStory(id as StoryId));
}
export function storyLine(copy: StoryCopy, language: AppLanguage) { return copy[language]; }
export const storyClueChoices = [
  { letter: 'B', name: 'Butterfly', emoji: '🦋' }, { letter: 'S', name: 'Star', emoji: '⭐' },
  { letter: 'L', name: 'Leaf', emoji: '🍃' }, { letter: 'M', name: 'Monkey', emoji: '🐵' },
  { letter: 'R', name: 'Rabbit', emoji: '🐰' }, { letter: 'F', name: 'Fish', emoji: '🐟' },
];
export function createStoryClueChoices(letter: string) {
  const answer = storyClueChoices.find(choice => choice.letter === letter);
  if (!answer) throw new Error('story_clue_invalid');
  return shuffled([answer, ...shuffled(storyClueChoices.filter(choice => choice !== answer)).slice(0, 3)]);
}
export function getStoryPrompt(story: StoryDefinition, stage: StoryStage, path: StoryPath | null, ending: StoryEnding | null, language: AppLanguage) {
  if (stage === 'library') return translateText('Tap a friend. Let’s play a story!', language);
  if (stage === 'welcome') return storyLine(story.intro, language);
  if (stage === 'path') return storyLine(story.challenge, language);
  if (stage === 'ending') return storyLine(story.endingPrompt, language);
  if (stage === 'clue') return translateText(`Tap ${getStoryClueWord(story, path)[0]}.`, language);
  return storyLine(story.endings.find(item => item.id === ending)?.text ?? story.endings[0].text, language);
}
export function getStoryClueWord(story: StoryDefinition, path: StoryPath | null) {
  return story.paths.find(item => item.id === path)?.clueWord ?? story.clueWord;
}
function isCopy(value: unknown): value is StoryCopy {
  if (!value || typeof value !== 'object') return false;
  const copy = value as Record<string, unknown>;
  return ['en', 'ur', 'ko', 'ar'].every(locale => typeof copy[locale] === 'string' && (copy[locale] as string).trim().length > 0) && ['ur', 'ko', 'ar'].every(locale => copy[locale] !== copy.en) && /[\u0600-\u06FF]/.test(copy.ur as string) && /[\u0600-\u06FF]/.test(copy.ar as string) && /[\uAC00-\uD7AF]/.test(copy.ko as string);
}
export function isStoryContent(value: unknown): value is StoryPackContent {
  if (!value || typeof value !== 'object') return false;
  const pack = value as StoryPackContent;
  if (!Number.isInteger(pack.version) || pack.version < 1 || !Array.isArray(pack.stories) || pack.stories.length !== storyIds.length) return false;
  if (new Set(pack.stories.map(story => story?.id)).size !== storyIds.length) return false;
  return pack.stories.every(story => storyIds.includes(story?.id) && typeof story.character === 'string' && /^[BSLMRF][A-Z]*$/.test(story.clueWord) &&
    [story.title, story.mission, story.intro, story.challenge, story.endingPrompt].every(isCopy) &&
    Array.isArray(story.paths) && story.paths.length === 2 && new Set(story.paths.map(path => path?.id)).size === 2 &&
    story.paths.every(path => path && ['boat', 'bridge'].includes(path.id) && isCopy(path.title) && typeof path.emoji === 'string' && /^[BSLMRF][A-Z]*$/.test(path.clueWord)) &&
    Array.isArray(story.endings) && story.endings.length === 2 && new Set(story.endings.map(ending => ending?.id)).size === 2 &&
    story.endings.every(ending => ending && ['share', 'tree'].includes(ending.id) && isCopy(ending.title) && isCopy(ending.text) && typeof ending.emoji === 'string'));
}
