// Whole-activity gates. Starter content limits remain in access.ts and the
// individual activities (letters, animals, lessons, sounds and habitats).
const premiumRoutes = new Set([
  '/sound-detective',
  '/sort-pattern',
  '/memory',
  '/animal-homes',
  '/first-letter',
  '/shape-hunt',
  '/count-stars',
  '/letter-bubbles',
  '/find-animal',
  '/animal-puzzle', // Historical Find the Animal ID.
]);

export function requiresPremiumActivity(route: string): boolean {
  return premiumRoutes.has(route.split('?')[0]);
}

export type ActivityAccess = 'loading' | 'locked' | 'available';
export function getActivityAccess(route: string, state: {
  hydrated: boolean;
  premium: boolean;
  purchaseStatusChecked: boolean;
}): ActivityAccess {
  if (!state.hydrated) return 'loading';
  if (!requiresPremiumActivity(route) || state.premium) return 'available';
  return state.purchaseStatusChecked ? 'locked' : 'loading';
}
