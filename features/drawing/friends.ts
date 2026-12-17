import { getLearningLetters } from '../../data/learningLetters';
import type { AppLanguage } from '../../localization';

export const drawingFriends = [
  { name: 'Lion', emoji: '🦁', en: 'L', ur: 'ش', premium: false },
  { name: 'Rabbit', emoji: '🐰', en: 'R', ur: 'خ', premium: false },
  { name: 'Elephant', emoji: '🐘', en: 'E', ur: 'ہ', premium: false },
  { name: 'Cat', emoji: '🐱', en: 'C', ur: 'ب', premium: true },
  { name: 'Giraffe', emoji: '🦒', en: 'G', ur: 'ز', premium: true },
  { name: 'Fish', emoji: '🐟', en: 'F', ur: 'م', premium: true },
] as const;
export type DrawingFriend = typeof drawingFriends[number];
export function canDrawFriend(friend: DrawingFriend, premium: boolean) { return !friend.premium || premium; }
export function getDrawingLetter(friend: DrawingFriend, language: AppLanguage) {
  const letter = getLearningLetters(language).find(letter => letter.upper === (language === 'ur' ? friend.ur : friend.en))!;
  return { ...letter, animal: friend.name, animalEmoji: friend.emoji };
}
export const drawingBackgrounds = [
  { id: 'paper', title: 'White paper', premium: false },
  { id: 'sky', title: 'Blue sky', premium: true },
  { id: 'garden', title: 'Green garden', premium: true },
] as const;
export type DrawingBackgroundId = typeof drawingBackgrounds[number]['id'];
