import { useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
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

function Greeting({ friend }: { friend: Buddy }) {
  const [ready, setReady] = useState(false);
  const player = useVideoPlayer(portraits[friend].greeting, instance => {
    instance.muted = true;
    instance.loop = false;
    instance.audioMixingMode = 'mixWithOthers';
  });

  useEffect(() => { player.play(); }, [player]);

  return <>
    <VideoView player={player} nativeControls={false} playsInline contentFit="cover"
      surfaceType={Platform.OS === 'android' ? 'textureView' : 'surfaceView'}
      onFirstFrameRender={() => setReady(true)} style={styles.video} />
    {!ready && <Image accessible={false} source={portraits[friend].hello} style={styles.poster} />}
  </>;
}

export function BuddyPortrait({ friend, shown }: { friend: Buddy; shown: boolean }) {
  const reducedMotion = useReducedMotion();

  return <View pointerEvents="none" style={styles.scene}>
    {shown && !reducedMotion
      ? <Greeting friend={friend} />
      : <Image accessible={false} source={shown ? portraits[friend].hello : portraits[friend].peek} style={styles.poster} />}
  </View>;
}

const styles = StyleSheet.create({
  scene: { width: '100%', aspectRatio: 1, overflow: 'hidden' },
  video: { position: 'absolute', width: '100%', height: '100%' },
  poster: { width: '100%', height: '100%' },
});
