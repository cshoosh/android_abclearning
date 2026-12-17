import { canDrawFriend, drawingBackgrounds, drawingFriends, getDrawingLetter } from './friends';
import { translateText } from '../../localization';

test('each drawing friend teaches its matching English or Urdu letter', () => {
  expect(drawingFriends.map(friend => getDrawingLetter(friend, 'en').upper)).toEqual(['L', 'R', 'E', 'C', 'G', 'F']);
  expect(drawingFriends.map(friend => getDrawingLetter(friend, 'ur').upper)).toEqual(['ش', 'خ', 'ہ', 'ب', 'ز', 'م']);
  for (const language of ['en', 'ur', 'ko', 'ar'] as const) {
    for (const friend of drawingFriends) {
      const letter = getDrawingLetter(friend, language);
      expect(letter.animal).toBe(friend.name);
      const source = `Draw ${friend.name} and learn ${letter.upper}!`;
      if (language !== 'en') expect(translateText(source, language)).not.toBe(source);
    }
  }
});


test('the original three animals and white paper stay free while new pictures and backgrounds need Premium', () => {
  expect(drawingFriends.filter(friend => canDrawFriend(friend, false)).map(friend => friend.name)).toEqual(['Lion', 'Rabbit', 'Elephant']);
  expect(drawingFriends.every(friend => canDrawFriend(friend, true))).toBe(true);
  expect(drawingBackgrounds.filter(background => !background.premium).map(background => background.id)).toEqual(['paper']);
});
