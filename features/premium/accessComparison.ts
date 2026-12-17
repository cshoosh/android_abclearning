import { contentPacks } from '../../domain/contentAccess';

export const freeLearningCopy = [
  ...Object.values(contentPacks).map(activity => activity.freeSummary),
  '3 stories, Daily Adventure and celebrations',
  'Draw freely or color 3 animal friends',
  '3 lessons with Lion',
  '3 Animal Band sounds',
  'Lion Grove and Whale Reef',
];

export const premiumExtrasCopy = [
  '3 more stories with Lion, Turtle and Panda',
  'Color Cat, Giraffe and Fish',
  'Blue sky and green garden backgrounds',
  ...Object.values(contentPacks).map(activity => activity.premiumSummary),
  'Stickers for all 26 animal friends',
  '6 more lessons with Lion',
  'All 6 Animal Band sounds',
  'Yak Mountain and Alligator Pond',
];

export const comparisonHeadings = {
  free: 'Free',
  freeDescription: 'Every activity has something free to play. Play again as often as you like.',
  premium: 'With Premium',
  premiumDescription: 'More letters, animals and ways to play.',
  extras: 'More to play',
};
