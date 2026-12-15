import { homeActivities } from '../../data/content';

export const FEATURED_ACTIVITY_IDS_KEY = 'featured_activity_ids';
export const ALL_HOME_ACTIVITY_IDS = homeActivities.map(activity => activity.id);
export const DEFAULT_FEATURED_ACTIVITY_IDS = ['playground', 'adventure', 'teach-lion', 'story-quest', 'animal-band'];

export function parseFeaturedActivityIds(rawValue: string): string[] {
  try {
    const value: unknown = JSON.parse(rawValue);
    if (!Array.isArray(value)) return DEFAULT_FEATURED_ACTIVITY_IDS;

    const supportedIds = new Set(ALL_HOME_ACTIVITY_IDS);
    const migrated = value.map(id => id === 'story-maker' ? 'story-quest' : id);
    const validIds = migrated.filter((id): id is string => typeof id === 'string' && id !== 'learn' && supportedIds.has(id));
    // Keep the same first slide even when Android uses a cached remote list.
    return [...new Set(['playground', ...validIds, ...DEFAULT_FEATURED_ACTIVITY_IDS])].slice(0, 5);
  } catch {
    return DEFAULT_FEATURED_ACTIVITY_IDS;
  }
}
