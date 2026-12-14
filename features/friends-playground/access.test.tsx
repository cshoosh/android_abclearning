import type { ReactElement } from 'react';
import { friends } from './friends';
import FriendsPlayground from './FriendsPlayground';
import HabitatRoute from '../../app/lion-grove';

const mockPush = jest.fn();
const mockLocked = jest.fn();
let mockFriend: string;
let mockState = { hydrated: true, premium: false, purchaseStatusChecked: true };
jest.mock('../../store/useAppStore', () => ({
  useAppStore: (select: (state: typeof mockState) => unknown) =>
    select(mockState),
}));
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ friend: mockFriend }),
  router: { push: (...args: unknown[]) => mockPush(...args) },
  Redirect: 'Redirect',
}));
jest.mock('../../components/LaunchSplash', () => ({ LaunchSplash: 'Splash' }));
jest.mock('../lion-grove/LionGrove', () => ({
  __esModule: true,
  default: 'Habitat',
}));
jest.mock('../../components/ui', () => ({
  ActivityTile: 'Tile',
  Header: 'Header',
  Screen: 'Screen',
}));
jest.mock('../../services/analytics', () => ({
  activityAnalytics: { locked: () => mockLocked() },
}));

beforeEach(() => {
  mockPush.mockClear();
  mockState = { hydrated: true, premium: false, purchaseStatusChecked: true };
});

function tiles() {
  const grid = FriendsPlayground().props.children[1];
  return grid.props.children as ReactElement<{
    locked: boolean;
    onPress(): void;
  }>[];
}

test.each([false, true])(
  'picker and direct routes agree for premium=%s',
  (premium) => {
    mockState.premium = premium;
    const cards = tiles();
    friends.forEach((friend, index) => {
      const locked = !premium && ['yak', 'alligator'].includes(friend.id);
      mockFriend = friend.id;
      expect(cards[index].props.locked).toBe(locked);
      cards[index].props.onPress();
      const route = HabitatRoute();
      if (locked) {
        expect(mockPush).toHaveBeenLastCalledWith('/parent-gate?next=premium');
        expect(route.type).toBe('Redirect');
        expect(route.props.href).toBe('/parent-gate?next=premium');
      } else {
        expect(mockPush).toHaveBeenLastCalledWith({
          pathname: '/lion-grove',
          params: { friend: friend.id },
        });
        expect(route.type).toBe('Habitat');
        expect(route.props.friend.id).toBe(friend.id);
      }
    });
  },
);

test('premium habitats wait for restoration while free habitats stay available', () => {
  mockState.purchaseStatusChecked = false;
  mockFriend = 'yak';
  expect(HabitatRoute().type).toBe('Splash');
  mockState.premium = true;
  expect(HabitatRoute().type).toBe('Habitat');
  mockState.hydrated = false;
  expect(HabitatRoute().type).toBe('Splash');
  mockFriend = 'whale';
  expect(HabitatRoute().type).toBe('Habitat');
});
