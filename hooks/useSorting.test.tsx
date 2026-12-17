import React from 'react';
import { useSorting } from './useEarlyLearning';
import { correctSortBin } from '../domain/earlyLearning';
const renderer = require('react-test-renderer');
const mockReward = jest.fn();
const mockRetry = jest.fn();
jest.mock('../store/useAppStore', () => ({ useAppStore: () => ({ hydrated: true, voice: false, language: 'en', reward: mockReward }) }));
jest.mock('../services/audio', () => ({ speak: jest.fn() }));
jest.mock('../services/uiSoundEvents', () => ({ playUiSound: jest.fn() }));
jest.mock('./useWrongAnswerFeedback', () => ({ useWrongAnswerFeedback: () => ({ message: '', showWrongAnswer: mockRetry }) }));
let game: ReturnType<typeof useSorting>;
function Sort() { game = useSorting(false); return null; }
beforeEach(() => { jest.useFakeTimers(); jest.clearAllMocks(); (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true; });
afterEach(() => jest.useRealTimers());
test('holds the placed piece briefly, ignores rapid taps and shows each sorted piece in its basket', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Sort />); });
  const answer = correctSortBin(game.round, 0)!;
  const original = game.round.pieces[0];
  await renderer.act(async () => { game.choose(answer); game.choose(answer); });
  expect(game.counts[answer]).toBe(1);
  expect(game.sortedPieces).toEqual([original]);
  expect(game.placing).toBe(answer);
  expect(game.pieceIndex).toBe(0);
  await renderer.act(async () => { jest.advanceTimersByTime(650); });
  expect(game.pieceIndex).toBe(1);
  expect(game.placing).toBeNull();
  await renderer.act(async () => { tree.unmount(); });
});
test('wrong baskets preserve the piece and final completion waits for visible placement', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Sort />); });
  const wrong = game.round.bins.find(bin => bin.id !== correctSortBin(game.round, 0))!.id;
  await renderer.act(async () => { game.choose(wrong); });
  expect(game.sortedPieces).toHaveLength(0);
  expect(mockRetry).toHaveBeenCalledTimes(1);
  for (let i = 0; i < game.round.pieces.length; i++) {
    await renderer.act(async () => { game.choose(correctSortBin(game.round, i)!); });
    expect(game.answered).toBe(false);
    await renderer.act(async () => { jest.advanceTimersByTime(650); });
  }
  expect(game.answered).toBe(true);
  expect(game.sortedPieces).toHaveLength(4);
  await renderer.act(async () => { game.next(); });
  expect(game.pieceIndex).toBe(0);
  expect(game.sortedPieces).toEqual([]);
  expect(game.round.dimension).toBe('shape');
  await renderer.act(async () => { tree.unmount(); });
});
