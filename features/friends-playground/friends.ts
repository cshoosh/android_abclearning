import { groveCopy } from '../lion-grove/copy';

export const playgroundTitle = 'Friends Playground';
export const friends = [
  { id: 'lion', requiresPremium: false, name: 'Lion', title: groveCopy.title, emoji: '🦁', color: '#D7EBC6' },
  { id: 'whale', requiresPremium: false, name: 'Whale', title: 'Whale Reef', emoji: '🐋', color: '#BEE8EE' },
  { id: 'yak', requiresPremium: true, name: 'Yak', title: 'Yak Mountain', emoji: '🏔️', color: '#DFE3F4' },
  { id: 'alligator', requiresPremium: true, name: 'Alligator', title: 'Alligator Pond', emoji: '🐊', color: '#D8E7AA' },
] as const;

export type Friend = (typeof friends)[number];
export function getFriend(id?: string | string[]) {
  return friends.find((friend) => friend.id === id) ?? friends[0];
}

export function habitatCopy(friend: Friend) {
  if (friend.id === 'lion') return groveCopy;
  return {
    ...groveCopy,
    title: friend.title,
    touch: 'Drag to move. Swipe to look around.',
    keys: 'Arrow keys to move · Drag to look around',
    move: 'Move your friend',
    mute: 'Mute habitat sounds',
    unmute: 'Turn on habitat sounds',
    loading: 'Opening the habitat…',
    error: 'The habitat could not open on this device.',
    download: 'Downloading Friends Playground…',
    downloadError: 'The download didn’t finish. Check your connection and try again.',
  };
}
