import React from 'react';
import { useStoryQuest } from './useStoryQuest';
import bundle from '../story-packs/v2/stories.json';
import { getStoryClueWord } from '../domain/storyQuest';

const renderer = require('react-test-renderer');
const mockReward = jest.fn();
const mockPush = jest.fn();
const mockDownload = jest.fn();
const mockState = { hydrated: true, premium: false, purchaseStatusChecked: true, language: 'en', voice: false, reward: mockReward };
jest.mock('../store/useAppStore', () => ({ useAppStore: Object.assign(() => mockState, { getState: () => mockState }) }));
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('../services/audio', () => ({ speak: jest.fn() }));
jest.mock('../services/analytics', () => ({ activityAnalytics: { action: jest.fn(), locked: jest.fn(), resource: jest.fn() } }));
jest.mock('../services/storyPacks/storyPackService', () => ({ loadStoryContent: () => Promise.resolve(require('../story-packs/v2/stories.json')), downloadStoryMedia: (...args: unknown[]) => mockDownload(...args) }));
let game: ReturnType<typeof useStoryQuest>;
function Harness() { game = useStoryQuest(); return null; }
beforeEach(() => {
  jest.clearAllMocks(); jest.useFakeTimers();
  Object.assign(mockState, { premium: false, purchaseStatusChecked: true });
  mockDownload.mockResolvedValue(null);
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => jest.useRealTimers());

test('only a paid story tap opens the parent gate and restoration does not block the free stories', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  expect(game.stories).toHaveLength(6); expect(mockPush).not.toHaveBeenCalled();
  mockState.purchaseStatusChecked = false;
  await renderer.act(async () => { game.chooseStory('rescue'); });
  expect(mockPush).not.toHaveBeenCalled();
  await renderer.act(async () => { game.chooseStory('star'); });
  expect(game.stage).toBe('welcome');
  mockState.purchaseStatusChecked = true;
  await renderer.act(async () => { game.chooseStory('rescue'); });
  expect(mockPush).toHaveBeenCalledWith('/parent-gate?next=premium');
  await renderer.act(async () => { tree.unmount(); });
});

test.each(['rescue', 'ocean', 'bedtime'] as const)('%s plays completely offline, rewards once and returns to free stories on access expiry', async id => {
  mockState.premium = true;
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  await renderer.act(async () => { game.chooseStory(id); });
  expect(game.stage).toBe('welcome'); expect(mockDownload).not.toHaveBeenCalled();
  await renderer.act(async () => { game.start(); });
  await renderer.act(async () => { game.choosePath('bridge'); });
  const letter = getStoryClueWord(game.story, 'bridge')[0];
  await renderer.act(async () => { game.chooseLetter('Z'); }); expect(game.stage).toBe('clue');
  await renderer.act(async () => { game.chooseLetter(letter); }); expect(game.stage).toBe('ending');
  await renderer.act(async () => { game.finish('tree'); game.finish('tree'); });
  expect(mockReward).toHaveBeenCalledTimes(1); expect(mockReward).toHaveBeenCalledWith('story-quest');
  await renderer.act(async () => { jest.advanceTimersByTime(2600); }); expect(game.stage).toBe('complete');
  mockState.premium = false;
  await renderer.act(async () => { tree.update(<Harness />); });
  expect(game.stage).toBe('library'); expect(game.story.id).toBe('star');
  expect(game.stories.filter(story => ['star', 'shell', 'picnic'].includes(story.id))).toHaveLength(3);
  expect(game.stories.length).toBe(bundle.stories.length);
  await renderer.act(async () => { tree.unmount(); });
});
