import { ThinkingActivityIcon } from './ThinkingActivityIcon';
import { Image, StyleSheet, type ImageSourcePropType } from 'react-native';

const icons: Record<string, ImageSourcePropType> = {
  'sound-detective': require('../assets/activity-icons/sound-detective.png'),
  'sort-pattern': require('../assets/activity-icons/sort-pattern.png'),
  'more-less-same': require('../assets/activity-icons/more-less-same.png'),
  animals: require('../assets/activity-icons/animal-sounds.png'),
  'teach-lion': require('../assets/activity-icons/teach-lion.png'),
  'story-quest': require('../assets/activity-icons/story-quest.png'),
  'story-maker': require('../assets/activity-icons/story-quest.png'),
};

export function hasActivityIcon(id: string) {
  return id === 'counting' || id === 'memory' || Boolean(icons[id]);
}

export function ActivityIcon({ id, size }: { id: string; size: number }) {
  if (id === 'counting' || id === 'memory') return <ThinkingActivityIcon id={id} size={size} />;
  return <Image source={icons[id]} resizeMode="contain" accessible={false} style={[styles.icon, { width: size, height: size }]} />;
}

const styles = StyleSheet.create({ icon: { flexShrink: 0 } });
