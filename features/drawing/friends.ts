import { getLearningLetters } from '../../data/learningLetters';
import type { AppLanguage } from '../../localization';

export const drawingFriends = [
  { name: 'Lion', emoji: '🦁' },
  { name: 'Rabbit', emoji: '🐰' },
  { name: 'Elephant', emoji: '🐘' },
] as const;
export type DrawingFriend = typeof drawingFriends[number];

export function getDrawingLetter(friend: DrawingFriend, language: AppLanguage) {
  return getLearningLetters(language).find(letter => letter.animal === friend.name)!;
}
