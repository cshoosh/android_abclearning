import { DEFAULT_FEATURED_ACTIVITY_IDS } from './featuredActivitiesConfig.shared';

export { DEFAULT_FEATURED_ACTIVITY_IDS, FEATURED_ACTIVITY_IDS_KEY, parseFeaturedActivityIds } from './featuredActivitiesConfig.shared';

export async function fetchFeaturedActivityIds(): Promise<string[]> {
  return DEFAULT_FEATURED_ACTIVITY_IDS;
}
