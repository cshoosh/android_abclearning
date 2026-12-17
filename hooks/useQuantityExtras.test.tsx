import React from 'react';
import { useEqualPlates, useThreePlates } from './useEarlyLearning';
const renderer = require('react-test-renderer');
const mockReward = jest.fn();
const mockRetry = jest.fn();
jest.mock('../store/useAppStore', () => ({ useAppStore: () => ({ hydrated: true, voice: false, language: 'en', reward: mockReward }) }));
jest.mock('../services/audio', () => ({ speak: jest.fn() }));
jest.mock('../services/uiSoundEvents', () => ({ playUiSound: jest.fn() }));
jest.mock('./useWrongAnswerFeedback', () => ({ useWrongAnswerFeedback: () => ({ message: '', showWrongAnswer: mockRetry }) }));
let equal: ReturnType<typeof useEqualPlates>;
let three: ReturnType<typeof useThreePlates>;
function Equal() { equal = useEqualPlates(); return null; }
function Three() { three = useThreePlates(); return null; }
beforeEach(() => { jest.clearAllMocks(); (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true; });

test('equalizing stops at the correct amount, handles rapid taps and rewards only a full session', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Equal />); });
  for (let round = 0; round < 3; round++) {
    expect(equal.friend).toEqual(equal.round.friends[equal.round.smallerIndex]);
    expect(equal.prompt).toContain(equal.friend.name);
    await renderer.act(async () => { for (let tap = 0; tap < 30; tap++) equal.add(); });
    expect(equal.counts[0]).toBe(equal.counts[1]); expect(equal.answered).toBe(true);
    expect(mockReward).toHaveBeenCalledTimes(round === 2 ? 1 : 0);
    if (round < 2) await renderer.act(async () => { equal.next(); });
  }
  expect(mockReward).toHaveBeenCalledWith('more-less-same');
  await renderer.act(async () => { equal.next(); });
  expect(equal.index).toBe(0); expect(equal.answered).toBe(false); expect(equal.counts[0]).not.toBe(equal.counts[1]);
  await renderer.act(async () => { tree.unmount(); });
});

test('three plates allow retries and ignore duplicate correct answers', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Three />); });
  for (let round = 0; round < 3; round++) {
    await renderer.act(async () => { three.choose((three.round.answerIndex + 1) % 3); });
    expect(three.answered).toBe(false);
    await renderer.act(async () => { three.choose(three.round.answerIndex); three.choose(three.round.answerIndex); });
    expect(mockReward).toHaveBeenCalledTimes(round === 2 ? 1 : 0);
    if (round < 2) await renderer.act(async () => { three.next(); });
  }
  expect(mockRetry).toHaveBeenCalledTimes(3);
  await renderer.act(async () => { tree.unmount(); });
});
