import { activities } from '../data/activityCatalog';
import { miniGames } from './miniGames';
import { getActivityAccess, requiresPremiumActivity } from './activityAccess';

const restored = { hydrated: true, premium: false, purchaseStatusChecked: true };
const premiumRoutes = [
  '/sound-detective', '/sort-pattern', '/memory', '/animal-homes',
  '/first-letter', '/shape-hunt', '/count-stars', '/find-animal', '/letter-bubbles',
];
const freeRoutes = [
  '/learn', '/tracing', '/animals', '/find-letter', '/matching', '/colors-shapes',
  '/color-pop', '/counting', '/more-less-same', '/teach-lion', '/story-quest',
  '/animal-band', '/friends-playground', '/celebrate', '/adventure',
];

test.each(premiumRoutes)('%s blocks free access, waits for restoration and accepts any active premium entitlement', route => {
  expect(getActivityAccess(route, restored)).toBe('locked');
  expect(getActivityAccess(route, { ...restored, purchaseStatusChecked: false })).toBe('loading');
  expect(getActivityAccess(route, { ...restored, premium: true })).toBe('available');
  expect(getActivityAccess(route, { ...restored, premium: true, purchaseStatusChecked: false })).toBe('available');
  expect(getActivityAccess(route, { ...restored, premium: true, hydrated: false })).toBe('loading');
  expect(requiresPremiumActivity(`${route}?source=featured`)).toBe(true);
});

test.each(freeRoutes)('%s remains available while purchases restore', route => {
  expect(getActivityAccess(route, restored)).toBe('available');
  expect(getActivityAccess(route, { ...restored, purchaseStatusChecked: false })).toBe('available');
  expect(getActivityAccess(route, { ...restored, hydrated: false })).toBe('loading');
});

test('library and practice metadata agree with the route policy', () => {
  for (const activity of activities) {
    expect(activity.premium).toBe(requiresPremiumActivity(activity.route));
  }
  for (const game of miniGames) {
    expect(game.premium).toBe(requiresPremiumActivity(`/${game.id}`));
  }
  expect(requiresPremiumActivity('/animal-puzzle')).toBe(true);
});
