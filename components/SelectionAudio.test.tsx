import React from 'react';
import { AppState } from 'react-native';
import { BackgroundMusic } from './BackgroundMusic';
import { UiSoundEffects } from './UiSoundEffects';
import { playUiSound } from '../services/uiSoundEvents';
import { requestBackgroundMusicResume } from '../services/backgroundMusicEvents';

const renderer = require('react-test-renderer');
const mockState = { hydrated: true, onboarded: false, music: true, effects: true, stars: 0 };
let mockPathname = '/';
const mockPlayers = new Map<unknown, {
  loop: boolean;
  volume: number;
  play: jest.Mock;
  pause: jest.Mock;
  seekTo: jest.Mock;
}>();

jest.mock('../assets/music/abc-friends-gentle-loop.mp3', () => 'default-music');
jest.mock('../assets/music/count-feed-game-loop.mp3', () => 'counting-music');
jest.mock('../assets/music/abc-friends-gentle-game-loop.mp3', () => 'game-music');
jest.mock('../assets/music/teach-lion-kalimba-adventure-loop.mp3', () => 'lion-music');
jest.mock('../assets/sounds/ui-pop.mp3', () => 'ui-pop');
jest.mock('../assets/sounds/ui-success.mp3', () => 'ui-success');
jest.mock('../assets/sounds/bubble-pop.wav', () => 'bubble-pop');
jest.mock('../assets/sounds/balloon-pop.wav', () => 'balloon-pop');
jest.mock('../assets/sounds/feed-eat.mp3', () => 'feed-eat');
jest.mock('../assets/sounds/feed-miss.mp3', () => 'feed-miss');

jest.mock('../store/useAppStore', () => ({
  useAppStore: Object.assign(
    (select: (state: typeof mockState) => unknown) => select(mockState),
    { getState: () => mockState },
  ),
}));
jest.mock('expo-router', () => ({ usePathname: () => mockPathname }));
jest.mock('expo-audio', () => ({
  useAudioPlayer: (source: unknown) => {
    if (!mockPlayers.has(source)) {
      mockPlayers.set(source, {
        loop: false,
        volume: 0,
        play: jest.fn(),
        pause: jest.fn(),
        seekTo: jest.fn().mockResolvedValue(undefined),
      });
    }
    return mockPlayers.get(source);
  },
  useAudioPlayerStatus: () => ({ isLoaded: true, didJustFinish: false }),
}));

function Harness() {
  return <><BackgroundMusic /><UiSoundEffects /></>;
}

const musicAsset = require('../assets/music/abc-friends-gentle-loop.mp3');
const popAsset = require('../assets/sounds/ui-pop.mp3');
const effectAssets = [
  popAsset,
  require('../assets/sounds/ui-success.mp3'),
  require('../assets/sounds/bubble-pop.wav'),
  require('../assets/sounds/balloon-pop.wav'),
  require('../assets/sounds/feed-eat.mp3'),
  require('../assets/sounds/feed-miss.mp3'),
];
let tree: ReturnType<typeof renderer.create>;
const initialAppState = AppState.currentState;

beforeEach(() => {
  mockPlayers.clear();
  Object.assign(mockState, { hydrated: true, onboarded: false, music: true, effects: true, stars: 0 });
  mockPathname = '/';
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: jest.fn() });
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(async () => {
  await renderer.act(async () => { tree?.unmount(); });
  AppState.currentState = initialAppState;
  jest.restoreAllMocks();
});

it.each(['/', '/play'])('plays music and suppresses effects during friend selection at %s', async pathname => {
  mockPathname = pathname;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });

  expect(mockPlayers.get(musicAsset)?.play).toHaveBeenCalled();
  expect(mockPlayers.get(musicAsset)?.loop).toBe(true);
  await renderer.act(async () => {
    playUiSound('pop');
    playUiSound('success');
    mockState.stars = 1;
    tree.update(<Harness />);
  });
  for (const source of effectAssets) {
    expect(mockPlayers.get(source)?.play).not.toHaveBeenCalled();
  }
});

it('honors the music toggle and resume request before onboarding completes', async () => {
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  const music = mockPlayers.get(musicAsset)!;
  mockState.music = false;
  await renderer.act(async () => { tree.update(<Harness />); });
  expect(music.pause).toHaveBeenCalled();

  music.play.mockClear();
  requestBackgroundMusicResume();
  expect(music.play).not.toHaveBeenCalled();
  mockState.music = true;
  requestBackgroundMusicResume();
  expect(music.play).toHaveBeenCalledTimes(1);
});

it('supports activity effects and enables home effects after friend selection', async () => {
  mockPathname = '/animals';
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  const pop = mockPlayers.get(popAsset)!;
  playUiSound('pop');
  expect(pop.play).toHaveBeenCalledTimes(1);

  mockPathname = '/';
  await renderer.act(async () => { tree.update(<Harness />); });
  pop.play.mockClear();
  playUiSound('pop');
  expect(pop.play).not.toHaveBeenCalled();

  mockState.onboarded = true;
  await renderer.act(async () => { tree.update(<Harness />); });
  playUiSound('pop');
  expect(pop.play).toHaveBeenCalledTimes(1);
});
