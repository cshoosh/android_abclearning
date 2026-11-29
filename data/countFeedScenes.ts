import type { ImageSourcePropType } from 'react-native';
import type { HabitatId } from './playActivities';

export const countFeedScenes: Record<HabitatId, ImageSourcePropType> = {
  jungle: require('../assets/scenes/count-feed-jungle.jpg'),
  ocean: require('../assets/scenes/count-feed-ocean.jpg'),
  farm: require('../assets/scenes/count-feed-farm.jpg'),
  home: require('../assets/scenes/count-feed-home.jpg'),
  forest: require('../assets/scenes/count-feed-forest.jpg'),
  pond: require('../assets/scenes/count-feed-pond.jpg'),
  savanna: require('../assets/scenes/count-feed-savanna.jpg'),
  grassland: require('../assets/scenes/count-feed-grassland.jpg'),
  mountains: require('../assets/scenes/count-feed-mountains.jpg'),
};
