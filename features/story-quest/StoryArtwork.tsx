import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { AnimalIllustration } from '../../components/AnimalIllustration';
import { VisualAsset } from '../../components/visualAssets';
import type { StoryEnding, StoryId } from '../../domain/storyQuest';

export function StoryArtwork({ story, ending }: { story: StoryId; ending: StoryEnding | null }) {
  const ocean = story === 'ocean';
  const night = story === 'bedtime';
  return <View style={styles.scene} accessible={false}>
    <Svg width="100%" height="100%" viewBox="0 0 360 240" style={StyleSheet.absoluteFill}>
      <Rect width={360} height={240} rx={24} fill={night ? '#253D70' : ocean ? '#B5EDFF' : '#D9F2C5'} />
      {night ? <><Circle cx={287} cy={40} r={23} fill="#FFF0AB" /><Circle cx={295} cy={33} r={20} fill="#253D70" /></> : <Circle cx={52} cy={36} r={22} fill="#FFE59A" />}
      <Path d={ocean ? 'M0 166 Q50 142 100 166 Q150 190 200 166 Q260 142 360 166 L360 240 L0 240 Z' : 'M0 198 Q90 159 180 196 Q270 163 360 194 L360 240 L0 240 Z'} fill={ocean ? '#75D4EA' : night ? '#335E57' : '#A8D984'} />
    </Svg>
    <View style={styles.objects}><VisualAsset emoji={ocean ? '🫧' : night ? '⭐' : '🌳'} size={52} /><VisualAsset emoji={ending === 'share' ? ocean ? '🐚' : night ? '🎵' : '👋' : ocean ? '🫧' : night ? '🌙' : '🤗'} size={42} /></View>
    <View style={styles.friends}>
      <AnimalIllustration name={ocean ? 'Turtle' : night ? 'Panda' : 'Lion'} emoji={ocean ? '🐢' : night ? '🐼' : '🦁'} size={112} />
      <AnimalIllustration name={ocean ? 'Fish' : night ? 'Owl' : 'Rabbit'} emoji={ocean ? '🐟' : night ? '🦉' : '🐰'} size={86} />
    </View>
  </View>;
}
const styles = StyleSheet.create({
  scene: { width: '100%', maxWidth: 480, aspectRatio: 1.5, overflow: 'hidden', borderRadius: 24, justifyContent: 'space-between', padding: 16 },
  objects: { flexDirection: 'row', justifyContent: 'space-between' },
  friends: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 24 },
});
