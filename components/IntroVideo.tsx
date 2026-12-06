import React, { useState } from 'react';
import { Platform, Pressable, View, useWindowDimensions } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { VisualAsset } from './visualAssets';
import { colors } from '../theme/tokens';
import { translateText, type AppLanguage } from '../localization';

const introVideo = require('../assets/videos/abc-friends-app-intro.mp4');

export function IntroVideo({ language }: { language: AppLanguage }) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const [soundOn, setSoundOn] = useState(true);
  const player = useVideoPlayer(introVideo, currentPlayer => {
    currentPlayer.loop = false;
    currentPlayer.muted = false;
    currentPlayer.audioMixingMode = 'mixWithOthers';
    currentPlayer.play();
  });
  const videoHeight = Math.min(landscape ? height * 0.28 : width * 0.52, 248);
  const videoWidth = videoHeight * (16 / 9);

  return (
    <View
      style={{
        width: videoWidth,
        height: videoHeight,
        maxWidth: '100%',
        borderRadius: 24,
        backgroundColor: colors.navy,
        overflow: 'hidden',
        alignSelf: 'center',
      }}
    >
      <VideoView
        player={player}
        style={{ width: '100%', height: '100%' }}
        nativeControls={false}
        contentFit="contain"
        surfaceType={Platform.OS === 'android' ? 'textureView' : 'surfaceView'}
      />
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={translateText(soundOn ? 'Mute intro' : 'Play intro with sound', language)}
        accessibilityState={{ checked: soundOn }}
        onPress={() => {
          const nextSoundOn = !soundOn;
          player.muted = !nextSoundOn;
          setSoundOn(nextSoundOn);
        }}
        style={({ pressed }) => ({
          position: 'absolute',
          right: 10,
          top: 10,
          width: 46,
          height: 46,
          borderRadius: 16,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FFFFFFE8',
          transform: [{ scale: pressed ? 0.95 : 1 }],
        })}
      >
        <VisualAsset emoji={soundOn ? '🔊' : '🔇'} size={27} />
      </Pressable>
    </View>
  );
}
