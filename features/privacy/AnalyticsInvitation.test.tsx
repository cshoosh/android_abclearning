import React from 'react';
import { AnalyticsInvitation } from './AnalyticsInvitation';
import { router } from 'expo-router';
type RenderedButton = { props: { label: string; onPress: () => void } };
type Tree = { root: { findAllByType: (type: string) => RenderedButton[] }; unmount(): void; update(element: React.ReactElement): void; toJSON(): unknown };
const renderer = require('react-test-renderer') as { create(element: React.ReactElement): Tree; act(action: () => Promise<void>): Promise<void> };
const mockPatch = jest.fn();
const mockState = { analyticsEnabled: false, analyticsInvitationSeen: false, analyticsChoice: 'unseen', parentUnlocked: false, patch: mockPatch };
jest.mock('../../store/useAppStore', () => ({ useAppStore: () => mockState }));
jest.mock('../../services/analytics', () => ({ analyticsAvailable: true }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('../../components/AppText', () => ({ Text: 'Text' }));
jest.mock('../../components/ui', () => ({ BigButton: 'BigButton' }));
beforeEach(() => {
  jest.clearAllMocks(); mockState.analyticsInvitationSeen = false; mockState.parentUnlocked = false;
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
it('offers review and skip together; review goes through the parent gate without consenting', async () => {
  let tree!: Tree; const done = jest.fn();
  await renderer.act(async () => { tree = renderer.create(<AnalyticsInvitation onDone={done} />); });
  const buttons = tree.root.findAllByType('BigButton');
  expect(buttons.map((button: RenderedButton) => button.props.label)).toEqual(['Review sharing', 'Not now']);
  await renderer.act(async () => { buttons[0].props.onPress(); });
  expect(router.push).toHaveBeenCalledWith('/parent-gate?next=analytics');
  expect(mockPatch).toHaveBeenCalledWith({ analyticsInvitationSeen: true });
  expect(done).toHaveBeenCalled();
  await renderer.act(async () => { tree.unmount(); });
});
it('lets families skip without enabling anything or navigating away', async () => {
  let tree!: Tree;
  await renderer.act(async () => { tree = renderer.create(<AnalyticsInvitation />); });
  await renderer.act(async () => { tree.root.findAllByType('BigButton')[1].props.onPress(); });
  expect(mockPatch).toHaveBeenCalledWith({ analyticsInvitationSeen: true });
  expect(router.push).not.toHaveBeenCalled();
  mockState.analyticsInvitationSeen = true;
  await renderer.act(async () => { tree.update(<AnalyticsInvitation />); });
  expect(tree.toJSON()).toBeNull();
  await renderer.act(async () => { tree.unmount(); });
});
