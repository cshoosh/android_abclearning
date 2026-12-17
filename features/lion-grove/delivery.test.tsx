import React from 'react';
import { friends, type Friend } from '../friends-playground/friends';

let progressListener: ((event: { downloaded: number; total: number }) => void) | undefined;
const mockRemoveProgressListener = jest.fn();
const mockGame = { addListener: jest.fn((_event: string, listener: typeof progressListener) => { progressListener = listener; return { remove: mockRemoveProgressListener }; }), isInstalled: jest.fn(), prepare: jest.fn(), open: jest.fn() };
const mockState = { hydrated: true, language: 'en', effects: true };
jest.mock('expo', () => ({ requireOptionalNativeModule: () => mockGame }));
jest.mock('expo-router', () => ({ router: {}, useIsFocused: () => true }));
jest.mock('../../components/AppText', () => ({ Text: 'Text' }));
jest.mock('../../components/ui', () => ({ BigButton: 'BigButton' }));
jest.mock('../../store/useAppStore', () => ({
  useAppStore: Object.assign((select: (s: typeof mockState) => boolean) => select(mockState), {
    getState: () => mockState,
  }),
}));

const Game = require('./LionGrove.android').default;
type Tree = {
  root: { findByProps(props: Record<string, unknown>): { props: { onPress(): void; accessibilityValue?: { now: number } } } };
  unmount(): void;
};
const renderer = require('react-test-renderer') as {
  create(element: React.ReactElement): Tree;
  act(action: () => Promise<void>): Promise<void>;
};
let tree: Tree | undefined;
async function mount(friend?: Friend) {
  await renderer.act(async () => {
    tree = renderer.create(<Game friend={friend} />);
  });
}
beforeEach(() => {
  mockState.language = 'en';
  progressListener = undefined;
  mockRemoveProgressListener.mockClear();
  mockGame.isInstalled.mockReset();
  mockGame.prepare.mockReset();
  mockGame.open.mockReset().mockReturnValue(new Promise(() => {}));
});
afterEach(async () => {
  await renderer.act(async () => {
    tree?.unmount();
  });
  tree = undefined;
});
test('a cached game opens without requesting another download', async () => {
  mockGame.isInstalled.mockResolvedValue(true);
  await mount();
  expect(mockGame.prepare).not.toHaveBeenCalled();
  expect(mockGame.open).toHaveBeenCalledTimes(1);
});
test.each(friends)('$id opens the selected native habitat with its own title', async friend => {
  mockGame.isInstalled.mockResolvedValue(true);
  await mount(friend);
  expect(mockGame.open).toHaveBeenCalledWith(
    expect.objectContaining({ habitat: friend.id, title: friend.title }), true, false,
  );
});

test('failed delivery can be retried and the game opens after installation', async () => {
  mockGame.isInstalled.mockResolvedValue(false);
  mockGame.prepare.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined);
  await mount();
  expect(mockGame.open).not.toHaveBeenCalled();
  await renderer.act(async () => {
    tree!.root.findByProps({ label: 'Try again' }).props.onPress();
  });
  expect(mockGame.prepare).toHaveBeenCalledTimes(2);
  expect(mockGame.open).toHaveBeenCalledTimes(1);
});
test('a download completing after leaving the screen does not launch the game', async () => {
  mockGame.isInstalled.mockResolvedValue(false);
  let complete!: () => void;
  mockGame.prepare.mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        complete = resolve;
      }),
  );
  await mount();
  await renderer.act(async () => {
    tree!.unmount();
    tree = undefined;
  });
  await renderer.act(async () => {
    complete();
  });
  expect(mockGame.open).not.toHaveBeenCalled();
});

test('shows actual download progress and clamps invalid byte counts', async () => {
  mockGame.isInstalled.mockResolvedValue(false);
  mockGame.prepare.mockReturnValue(new Promise(() => {}));
  await mount();
  await renderer.act(async () => { progressListener?.({ downloaded: 25, total: 100 }); });
  expect(tree!.root.findByProps({ accessibilityRole: 'progressbar' }).props.accessibilityValue?.now).toBe(25);
  await renderer.act(async () => { progressListener?.({ downloaded: 150, total: 100 }); });
  expect(tree!.root.findByProps({ accessibilityRole: 'progressbar' }).props.accessibilityValue?.now).toBe(100);
});

test('localizes the progress accessibility label and releases its subscription', async () => {
  mockState.language = 'ar';
  mockGame.isInstalled.mockResolvedValue(false);
  mockGame.prepare.mockReturnValue(new Promise(() => {}));
  await mount();
  await renderer.act(async () => { progressListener?.({ downloaded: 25, total: 100 }); });
  const progress = tree!.root.findByProps({ accessibilityRole: 'progressbar' });
  expect(progress.props).toEqual(expect.objectContaining({
    accessibilityLabel: expect.stringMatching(/[\u0600-\u06ff]/),
    accessibilityValue: { min: 0, max: 100, now: 25 },
  }));
  await renderer.act(async () => { tree!.unmount(); tree = undefined; });
  expect(mockRemoveProgressListener).toHaveBeenCalledTimes(1);
});


test.each(['Split Install Error(-15): APP_NOT_OWNED', 'Play delivery error -15'])(
  'explains Play ownership failures (%s) without suggesting a network retry', async message => {
    mockGame.isInstalled.mockResolvedValue(false);
    mockGame.prepare.mockRejectedValue(new Error(message));
    await mount();
    expect(tree!.root.findByProps({ children: 'Ask a grown-up to install ABC Friends from Google Play to open this game.' })).toBeTruthy();
    expect(() => tree!.root.findByProps({ label: 'Try again' })).toThrow();
    expect(tree!.root.findByProps({ label: 'Back' })).toBeTruthy();
    expect(mockGame.open).not.toHaveBeenCalled();
  },
);
