import { drawingFriends, getDrawingLetter } from './friends';
import { translateText } from '../../localization';

test('each drawing friend teaches its matching English or Urdu letter', () => {
  expect(drawingFriends.map(friend => getDrawingLetter(friend, 'en').upper)).toEqual(['L', 'R', 'E']);
  expect(drawingFriends.map(friend => getDrawingLetter(friend, 'ur').upper)).toEqual(['ش', 'خ', 'ہ']);
  for (const language of ['en', 'ur', 'ko', 'ar'] as const) {
    for (const friend of drawingFriends) {
      const letter = getDrawingLetter(friend, language);
      expect(letter.animal).toBe(friend.name);
      const source = `Draw ${friend.name} and learn ${letter.upper}!`;
      if (language !== 'en') expect(translateText(source, language)).not.toBe(source);
    }
  }
});
