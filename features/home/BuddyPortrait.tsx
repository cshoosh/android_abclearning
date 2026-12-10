import { useEffect, useState } from 'react';
import { AppState, Image, Platform, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useReducedMotion } from 'react-native-reanimated';

const portraits = {
  Lion: {
    peek: require('../../assets/first-play/lion-peek.jpg'),
    hello: require('../../assets/first-play/lion-hello.jpg'),
    greeting: require('../../assets/first-play/lion-greeting.mp4'),
    idle: require('../../assets/first-play/lion-idle.mp4'),
  },
  Rabbit: {
    peek: require('../../assets/first-play/rabbit-peek.jpg'),
    hello: require('../../assets/first-play/rabbit-hello.jpg'),
    greeting: require('../../assets/first-play/rabbit-greeting.mp4'),
    idle: require('../../assets/first-play/rabbit-idle.mp4'),
  },
};

export type Buddy = keyof typeof portraits;

// Both greeting assets begin their quiet repeating section after 68 frames at 24 fps.
const settledStart = 68 / 24;

function BuddyClip({ friend, shown }: { friend: Buddy; shown: boolean }) {
  const [ready, setReady] = useState(false);
  const player = useVideoPlayer(shown ? portraits[friend].greeting : portraits[friend].idle, instance => {
    instance.muted = true;
    instance.loop = !shown;
    instance.audioMixingMode = 'mixWithOthers';
  });

  useEffect(() => {
    const syncPlayback = () => {
      if (AppState.currentState === 'active') player.play();
      else player.pause();
    };
    const foreground = AppState.addEventListener('change', syncPlayback);
    const ended = player.addListener('playToEnd', () => {
      if (shown) {
        player.currentTime = settledStart;
        syncPlayback();
      }
    });
    syncPlayback();
    return () => {
      foreground.remove();
      ended.remove();
    };
  }, [player, shown]);

  return <>
    <VideoView player={player} nativeControls={false} playsInline contentFit="cover"
      surfaceType={Platform.OS === 'android' ? 'textureView' : 'surfaceView'}
      onFirstFrameRender={() => setReady(true)} style={styles.video} />
    {!ready && <Image accessible={false} source={portraits[friend].peek} style={styles.poster} />}
  </>;
}

export function BuddyPortrait({ friend, shown }: { friend: Buddy; shown: boolean }) {
  const reducedMotion = useReducedMotion();

  return <View pointerEvents="none" style={styles.scene}>
    {!reducedMotion
      ? <BuddyClip key={shown ? 'greeting' : 'idle'} friend={friend} shown={shown} />
      : <Image accessible={false} source={shown ? portraits[friend].hello : portraits[friend].peek} style={styles.poster} />}
  </View>;
}

const styles = StyleSheet.create({
  scene: { width: '100%', aspectRatio: 1, overflow: 'hidden' },
  video: { position: 'absolute', width: '100%', height: '100%' },
  poster: { width: '100%', height: '100%' },
});
