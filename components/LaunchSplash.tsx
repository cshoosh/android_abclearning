import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';
import { Image, Platform, View, useWindowDimensions } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Text } from './AppText';
import { colors } from '../theme/tokens';

const mascotPoster = require('../assets/splash-poster.jpg');
const mascotIntro = require('../assets/videos/ltx-abc-friends-mascot-intro.mp4');

export function LaunchSplash() {
  const language = useAppStore(state => state.language);
  const { width } = useWindowDimensions();
  const player = useVideoPlayer(mascotIntro, currentPlayer => {
    currentPlayer.loop = true;
    currentPlayer.muted = true;
    currentPlayer.play();
  });

  return (
    <View
      accessibilityLabel={translateText('ABC Friends is getting ready', language)}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 26,
        paddingHorizontal: 24,
        paddingVertical: 32,
        backgroundColor: '#29B9F2',
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 760,
          aspectRatio: 16 / 9,
          overflow: 'hidden',
          borderRadius: Math.min(width * 0.07, 34),
          backgroundColor: colors.navy,
          boxShadow: '0 12px 28px rgba(25, 51, 77, 0.2)',
        }}
      >
        <Image source={mascotPoster} resizeMode="cover" accessible={false} style={{ width: '100%', height: '100%' }} />
        <VideoView
          player={player}
          nativeControls={false}
          contentFit="cover"
          surfaceType={Platform.OS === 'android' ? 'textureView' : 'surfaceView'}
          style={{ position: 'absolute', width: '100%', height: '100%' }}
        />
      </View>
      <View style={{ alignItems: 'center', gap: 9 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 30, fontWeight: '900', letterSpacing: 0.4 }}>
          ABC Friends
        </Text>
        <Text style={{ color: '#EAF9FF', fontSize: 16, fontWeight: '700', textAlign: 'center' }}>
          A little world of big discoveries
        </Text>
      </View>
    </View>
  );
}
