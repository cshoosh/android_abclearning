import type { Letter } from '../data/content';
import type { ActivityCompletion } from '../types/progress';

export function getWeeklyActivitySummary(history: readonly ActivityCompletion[], now: number) {
  const weekStart = now - 7 * 24 * 60 * 60 * 1000;
  const completions = history.filter(item => item.at >= weekStart && item.at <= now);
  const activeDays = new Set(completions.map(item => {
    const date = new Date(item.at);
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  })).size;

  return { activities: completions.length, activeDays };
}

export function getSuggestedPracticeLetter(
  letters: readonly Letter[],
  viewedLetters: readonly string[],
  tracedLetters: readonly string[],
  language: 'en' | 'ur',
): Letter | null {
  const keyFor = (letter: Letter) => language === 'ur' ? `ur:${letter.upper}` : letter.upper;
  return letters.find(letter => viewedLetters.includes(keyFor(letter)) && !tracedLetters.includes(keyFor(letter)))
    ?? letters.find(letter => !tracedLetters.includes(keyFor(letter)))
    ?? null;
}
