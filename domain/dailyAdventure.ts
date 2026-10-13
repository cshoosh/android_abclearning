import type { Letter } from '../data/content';

export const dailyAdventureSteps = ['listen', 'trace', 'together'] as const;
export type DailyAdventureStep = typeof dailyAdventureSteps[number];

export function getLocalDayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDailyAdventureLetter(letters: readonly Letter[], dayKey: string, premium: boolean): Letter {
  const available = premium ? letters : letters.slice(0, 6);
  const [year, month, day] = dayKey.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const yearStart = Date.UTC(year, 0, 1);
  const dayOfYear = Math.floor((date.getTime() - yearStart) / 86_400_000);
  return available[dayOfYear % available.length];
}
