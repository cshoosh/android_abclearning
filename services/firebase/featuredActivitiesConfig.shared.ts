import { homeActivities } from '../../data/content';

export const FEATURED_ACTIVITY_IDS_KEY = 'featured_activity_ids';
export const ALL_HOME_ACTIVITY_IDS = homeActivities.map(activity => activity.id);
export const DEFAULT_FEATURED_ACTIVITY_IDS = ['adventure', 'teach-lion', 'story-maker', 'animal-band', 'learn'];

export function parseFeaturedActivityIds(rawValue: string): string[] {
  try {
    const value: unknown = JSON.parse(rawValue);
    if (!Array.isArray(value)) return DEFAULT_FEATURED_ACTIVITY_IDS;

    const supportedIds = new Set(ALL_HOME_ACTIVITY_IDS);
    const validIds = value.filter((id): id is string => typeof id === 'string' && supportedIds.has(id));
    const uniqueIds = [...new Set(validIds)].slice(0, 5);
    const fallbackIds = DEFAULT_FEATURED_ACTIVITY_IDS.filter(id => !uniqueIds.includes(id));
    return [...uniqueIds, ...fallbackIds].slice(0, 5);
  } catch {
    return DEFAULT_FEATURED_ACTIVITY_IDS;
  }
}
