import { getLearningLetters } from '../data/learningLetters';
import { getDailyAdventureLetter, getLocalDayKey } from './dailyAdventure';

describe('daily adventure', () => {
  test('uses the device local calendar date as the daily key', () => {
    expect(getLocalDayKey(new Date(2026, 9, 3))).toBe('2026-10-03');
  });

  test('rotates through free letters deterministically by day', () => {
    const letters = getLearningLetters('en');

    expect(getDailyAdventureLetter(letters, '2026-01-01', false).upper).toBe('A');
    expect(getDailyAdventureLetter(letters, '2026-01-02', false).upper).toBe('B');
    expect(getDailyAdventureLetter(letters, '2026-01-01', false)).toEqual(getDailyAdventureLetter(letters, '2026-01-01', false));
  });

  test('uses the full letter set for Premium and only free letters otherwise', () => {
    const letters = getLearningLetters('en');

    expect(getDailyAdventureLetter(letters, '2026-01-07', false).upper).toBe('A');
    expect(getDailyAdventureLetter(letters, '2026-01-07', true).upper).toBe('G');
  });
});
