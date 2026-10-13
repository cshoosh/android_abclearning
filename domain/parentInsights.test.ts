import { getLearningLetters } from '../data/learningLetters';
import type { ActivityCompletion } from '../types/progress';
import { getSuggestedPracticeLetter, getWeeklyActivitySummary } from './parentInsights';

describe('parent progress insights', () => {
  test('summarizes completions and distinct play days from the last seven days', () => {
    const now = new Date(2026, 9, 3, 12).getTime();
    const history: ActivityCompletion[] = [
      { activity: 'trace', at: now },
      { activity: 'count-and-feed', at: now - 30 * 60 * 1000 },
      { activity: 'match', at: now - 2 * 24 * 60 * 60 * 1000 },
      { activity: 'find-letter', at: now - 7 * 24 * 60 * 60 * 1000 - 1 },
      { activity: 'memory-match', at: now + 1 },
    ];

    expect(getWeeklyActivitySummary(history, now)).toEqual({ activities: 3, activeDays: 2 });
  });

  test('suggests an explored but untraced Urdu letter first', () => {
    const suggestion = getSuggestedPracticeLetter(
      getLearningLetters('ur'),
      ['ur:ب', 'ur:ت'],
      ['ur:ب'],
      'ur',
    );

    expect(suggestion?.upper).toBe('ت');
  });

  test('returns no practice suggestion after every available letter is traced', () => {
    const availableLetters = getLearningLetters('en').slice(0, 6);
    const traced = availableLetters.map(letter => letter.upper);

    expect(getSuggestedPracticeLetter(availableLetters, traced, traced, 'en')).toBeNull();
  });
});
