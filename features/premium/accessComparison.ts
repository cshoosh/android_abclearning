import { activities } from '../../data/activityCatalog';
import { miniGames } from '../../domain/miniGames';
import { requiresPremiumActivity } from '../../domain/activityAccess';

export const freeLearningCopy = [
  'First 6 letters and tracing',
  'First 6 animal friends and their stickers',
  'Letter Hunt and Match the Friend',
  'Count & Feed and More, Less, Same',
  'Explore 4 colors and 4 shapes, plus Color Pop',
  'Daily Adventure, Story Quest and celebrations',
  '3 Teach the Lion lessons',
  '3 Animal Band sounds',
  'Lion Grove and Whale Reef',
];

// Use the same catalog and policy as the library and direct-route gates.
const libraryRoutes = new Set(activities.map(activity => activity.route));
export const premiumActivityTitles = [
  ...activities.filter(activity => requiresPremiumActivity(activity.route)).map(activity => activity.title),
  ...miniGames.filter(game => requiresPremiumActivity(`/${game.id}`) && game.id !== 'animal-puzzle' && !libraryRoutes.has(`/${game.id}`)).map(game => game.title),
];

export const premiumExtrasCopy = [
  'Full letter and tracing library',
  'All 26 animal friends and stickers',
  'All colors and shapes',
  '6 more Teach the Lion lessons',
  'All 6 Animal Band sounds',
  'Yak Mountain and Alligator Pond',
];

export const comparisonHeadings = {
  free: 'Free to explore',
  freeDescription: 'Included without a purchase. Starter limits are listed below.',
  premium: 'Premium unlocks',
  premiumDescription: 'Everything free, plus these activities and extra learning content.',
  activities: 'Premium activities and practice',
  extras: 'More learning content',
};
