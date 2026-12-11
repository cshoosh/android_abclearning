import React from 'react';
import { useAnimalHomes } from './useAnimalHomes';
import { speak } from '../services/audio';
import { activityAnalytics } from '../services/analytics';
import { translateText } from '../localization';
const renderer = require('react-test-renderer');
const mockReward = jest.fn();
const mockState = { voice: true, language: 'ur', reward: mockReward };
jest.mock('../store/useAppStore', () => ({ useAppStore: () => mockState }));
jest.mock('../services/audio', () => ({ speak: jest.fn() }));
jest.mock('../services/analytics', () => ({ activityAnalytics: { action: jest.fn() } }));
let game: ReturnType<typeof useAnimalHomes>;
function Harness() { game = useAnimalHomes(); return null; }

beforeEach(() => {
  jest.clearAllMocks();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

it('hints without advancing, prevents repeated rewards, and resets hints for each friend and replay', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  const firstAnimal = game.round.animal;
  expect(speak).toHaveBeenLastCalledWith(translateText(`Help ${firstAnimal} find a home!`, 'ur'), true, 'ur');
  expect(game.round.choices).toHaveLength(4);
  await renderer.act(async () => { game.continuePlay(); });
  expect(game.index).toBe(0);
  await renderer.act(async () => { game.chooseHome(game.round.choices.find(home => home.id !== game.round.home)!.id); });
  expect(game.hint).toBe(1);
  expect(game.answered).toBe(false);
  expect(game.index).toBe(0);
  expect(activityAnalytics.action).toHaveBeenCalledWith('retry');
  expect(speak).toHaveBeenLastCalledWith(translateText('Look! A little clue. Try this home.', 'ur'), true, 'ur');
  for (let index = 0; index < game.total; index += 1) {
    await renderer.act(async () => { game.chooseHome(game.round.home); game.chooseHome(game.round.home); });
    expect(game.answered).toBe(true);
    expect(game.hint).toBe(0);
    if (index < game.total - 1) {
      expect(mockReward).not.toHaveBeenCalled();
      await renderer.act(async () => { game.continuePlay(); });
      expect(game.answered).toBe(false);
    }
  }
  expect(game.finished).toBe(true);
  expect(mockReward).toHaveBeenCalledTimes(1);
  const lastAnimal = game.round.animal;
  await renderer.act(async () => { game.continuePlay(); });
  expect(game.round.animal).toBe(lastAnimal);
  await renderer.act(async () => { game.startAgain(); });
  expect(game.index).toBe(0);
  expect(game.finished).toBe(false);
  expect(game.answered).toBe(false);
  expect(game.round.animal).not.toBe(lastAnimal);
  await renderer.act(async () => { tree.unmount(); });
});
