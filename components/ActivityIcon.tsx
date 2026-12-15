import { Image, StyleSheet, type ImageSourcePropType } from 'react-native';

const icons: Record<string, ImageSourcePropType> = {
  'sound-detective': require('../assets/activity-icons/sound-detective.png'),
  animals: require('../assets/activity-icons/animal-sounds.png'),
  'teach-lion': require('../assets/activity-icons/teach-lion.png'),
  'story-quest': require('../assets/activity-icons/story-quest.png'),
  'story-maker': require('../assets/activity-icons/story-quest.png'),
};

export function hasActivityIcon(id: string) {
  return Boolean(icons[id]);
}

export function ActivityIcon({ id, size }: { id: string; size: number }) {
  return <Image source={icons[id]} resizeMode="contain" accessible={false} style={[styles.icon, { width: size, height: size }]} />;
}

const styles = StyleSheet.create({ icon: { flexShrink: 0 } });
