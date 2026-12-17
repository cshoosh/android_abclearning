import React, { useEffect } from 'react';
import { ContentPack } from './ContentPack';

const renderer = require('react-test-renderer');
const mockPush = jest.fn();
const mockLocked = jest.fn();
const mockMount = jest.fn();
const mockUnmount = jest.fn();
let mockState = { hydrated: true, premium: false, purchaseStatusChecked: false, language: 'en' };
jest.mock('../../store/useAppStore', () => ({ useAppStore: () => mockState }));
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('../../services/analytics', () => ({ activityAnalytics: { locked: () => mockLocked() } }));
jest.mock('../../components/AppText', () => ({ Text: 'Text' }));
jest.mock('../../components/visualAssets', () => ({ VisualAsset: 'Art' }));
jest.mock('../../components/LaunchSplash', () => ({ LaunchSplash: 'Splash' }));

function Game({ fullContent }: { fullContent: boolean }) {
  useEffect(() => { mockMount(fullContent); return () => mockUnmount(fullContent); }, [fullContent]);
  return <>{fullContent ? 'full round' : 'starter round'}</>;
}
function button(tree: ReturnType<typeof renderer.create>, label: string) {
  return tree.root.findAll((node: { props: { accessibilityLabel?: string; onPress?: unknown } }) => node.props.accessibilityLabel === label && typeof node.props.onPress === 'function')[0];
}
function Harness() {
  return <ContentPack family="letters">{fullContent => <Game fullContent={fullContent} />}</ContentPack>;
}
beforeEach(() => {
  jest.clearAllMocks();
  mockState = { hydrated: true, premium: false, purchaseStatusChecked: false, language: 'en' };
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

test('starter play loads during restoration; only tapping a paid pack opens the parent gate', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  expect(mockMount).toHaveBeenLastCalledWith(false);
  expect(mockPush).not.toHaveBeenCalled();
  expect(button(tree, 'All letters').props.disabled).toBe(true);
  await renderer.act(async () => { button(tree, 'All letters').props.onPress(); });
  expect(mockPush).not.toHaveBeenCalled();
  mockState.purchaseStatusChecked = true;
  await renderer.act(async () => { tree.update(<Harness />); });
  await renderer.act(async () => { button(tree, 'All letters').props.onPress(); });
  expect(mockPush).toHaveBeenCalledWith('/parent-gate?next=premium');
  expect(mockLocked).toHaveBeenCalledTimes(1);
  expect(mockMount).toHaveBeenCalledTimes(1);
  await renderer.act(async () => { tree.unmount(); });
});

test('pack switches and expired Premium unmount old gameplay before starter play resumes', async () => {
  mockState.premium = true;
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  expect(mockMount).toHaveBeenLastCalledWith(true);
  await renderer.act(async () => { button(tree, '6 letters').props.onPress(); });
  expect(mockUnmount).toHaveBeenLastCalledWith(true);
  expect(mockMount).toHaveBeenLastCalledWith(false);
  await renderer.act(async () => { button(tree, 'All letters').props.onPress(); });
  expect(mockMount).toHaveBeenLastCalledWith(true);
  mockState.premium = false;
  await renderer.act(async () => { tree.update(<Harness />); });
  expect(mockUnmount).toHaveBeenLastCalledWith(true);
  expect(mockMount).toHaveBeenLastCalledWith(false);
  expect(mockPush).not.toHaveBeenCalled();
  await renderer.act(async () => { tree.unmount(); });
});

test('no gameplay mounts before local hydration', async () => {
  mockState.hydrated = false;
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  expect(mockMount).not.toHaveBeenCalled();
  expect(tree.root.findAllByType('Splash')).toHaveLength(1);
  await renderer.act(async () => { tree.unmount(); });
});
