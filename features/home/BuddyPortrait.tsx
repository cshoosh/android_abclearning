import { useEffect, useState } from 'react';
import { AppState, Image, Platform, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { PlayfulBuddy } from './PlayfulBuddy';
import { useReducedMotion } from 'react-native-reanimated';

const portraits = {
  Lion: {
    peek: require('../../assets/first-play/lion-peek.jpg'),
    hello: require('../../assets/first-play/lion-hello.jpg'),
    greeting: require('../../assets/first-play/lion-greeting.mp4'),
  },
  Rabbit: {
    peek: require('../../assets/first-play/rabbit-peek.jpg'),
    hello: require('../../assets/first-play/rabbit-hello.jpg'),
    greeting: require('../../assets/first-play/rabbit-greeting.mp4'),
  },
};

export type Buddy = keyof typeof portraits;

function Greeting({ friend, onEnd }: { friend: Buddy; onEnd: () => void }) {
  const [ready, setReady] = useState(false);
  const player = useVideoPlayer(portraits[friend].greeting, instance => {
    instance.muted = true;
    instance.loop = false;
    instance.audioMixingMode = 'mixWithOthers';
  });

  useEffect(() => {
    const syncPlayback = () => {
      if (AppState.currentState === 'active') player.play();
      else player.pause();
    };
    const foreground = AppState.addEventListener('change', syncPlayback);
    const ended = player.addListener('playToEnd', onEnd);
    syncPlayback();
    return () => {
      foreground.remove();
      ended.remove();
    };
  }, [player, onEnd]);

  return <>
    <VideoView player={player} nativeControls={false} playsInline contentFit="cover"
      surfaceType={Platform.OS === 'android' ? 'textureView' : 'surfaceView'}
      onFirstFrameRender={() => setReady(true)} style={styles.video} />
    {!ready && <Image accessible={false} source={portraits[friend].peek} style={styles.poster} />}
  </>;
}

function RevealedBuddy({ friend }: { friend: Buddy }) {
  const [ended, setEnded] = useState(false);
  return ended ? <PlayfulBuddy friend={friend} shown /> : <Greeting friend={friend} onEnd={() => setEnded(true)} />;
}

export function BuddyPortrait({ friend, shown }: { friend: Buddy; shown: boolean }) {
  const reducedMotion = useReducedMotion();

  return <View pointerEvents="none" style={styles.scene}>
    {!reducedMotion
      ? (shown ? <RevealedBuddy friend={friend} /> : <PlayfulBuddy friend={friend} shown={false} />)
      : <Image accessible={false} source={shown ? portraits[friend].hello : portraits[friend].peek} style={styles.poster} />}
  </View>;
}

const styles = StyleSheet.create({
  scene: { width: '100%', aspectRatio: 1, overflow: 'hidden' },
  video: { position: 'absolute', width: '100%', height: '100%' },
  poster: { width: '100%', height: '100%' },
});
