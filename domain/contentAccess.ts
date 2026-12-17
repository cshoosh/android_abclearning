export const FREE_LETTER_COUNT = 6;
export const FREE_ANIMAL_COUNT = 6;
export const FREE_COLOR_COUNT = 4;
export const FREE_SHAPE_COUNT = 4;
export const FREE_SOUND_FAMILY_COUNT = 3;
export const FREE_COUNT_MAX = 5;

export function contentPool<T>(items: readonly T[], fullContent: boolean, starterCount: number): T[] {
  return [...(fullContent ? items : items.slice(0, starterCount))];
}

export const contentPacks = {
  quantities: { freeTitle: '2 plates', title: 'More to try', freeSummary: 'Compare food on 2 plates', premiumSummary: 'Count up to 10 pieces of food, compare 3 plates and make them equal' },
  letters: { freeTitle: '6 letters', title: 'All letters', freeSummary: '6 letters to hear, find and trace', premiumSummary: 'All letters to hear, find and trace' },
  animals: { freeTitle: '6 animals', title: 'All animals', freeSummary: '6 animal friends, their sounds and games', premiumSummary: 'All 26 animal friends, their sounds and games' },
  sounds: { freeTitle: 'Easy words', title: 'More words', freeSummary: 'Listen and match simple picture words', premiumSummary: 'More picture words to listen to and match' },
  sorting: { freeTitle: '2 baskets', title: '3 baskets', freeSummary: 'Sort colors and shapes into 2 baskets', premiumSummary: 'Sort colors and shapes into 3 baskets' },
  patterns: { freeTitle: 'Easy patterns', title: 'More patterns', freeSummary: 'Finish simple picture patterns', premiumSummary: 'Try trickier picture patterns' },
  memory: { freeTitle: '4 cards', title: '6 or 8 cards', freeSummary: 'Find matching animals on 4 cards', premiumSummary: 'Find matching animals on 6 or 8 cards' },
  colors: { freeTitle: '4 colors', title: 'More colors', freeSummary: '4 colors to explore and find', premiumSummary: 'All colors to explore and find' },
  shapes: { freeTitle: '4 shapes', title: 'More shapes', freeSummary: '4 shapes to explore and find', premiumSummary: 'All shapes to explore and find' },
  counting: { freeTitle: 'Count to 5', title: 'Count to 10', freeSummary: 'Count up to 5 stars', premiumSummary: 'Count up to 10 stars' },
} as const;
export type ContentPackFamily = keyof typeof contentPacks;
