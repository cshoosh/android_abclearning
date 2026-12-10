import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, Image, PixelRatio, Platform, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

const artwork = {
  Lion: {
    background: require('../../assets/scenes/count-feed-savanna.jpg'),
    poses: require('../../assets/first-play/lion-poses.png'),
    detailedPoses: require('../../assets/first-play/lion-poses-detail.png'),
  },
  Rabbit: {
    background: require('../../assets/scenes/count-feed-forest.jpg'),
    poses: require('../../assets/first-play/rabbit-poses.png'),
    detailedPoses: require('../../assets/first-play/rabbit-poses-detail.png'),
  },
};

export type Buddy = keyof typeof artwork;

// Four 16-frame actions from the Blender timeline share an open-eyed rest pose.
const actionLength = 16;
const columns = 8;
const wave = 3;
const standardFramePixels = 224;

function useBuddyFrame(shown: boolean, animated: boolean) {
  const [frame, setFrame] = useState(0);
  const cursor = useRef({ action: 0, step: 0, wavePending: false });

  useEffect(() => { cursor.current.wavePending = shown; }, [shown]);

  useEffect(() => {
    if (!animated) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const pose = cursor.current;
      if (pose.step === 0) {
        pose.action = pose.wavePending ? wave : (pose.action + 1 + Math.floor(Math.random() * 3)) % 4;
        pose.wavePending = false;
      }
      setFrame(pose.action * actionLength + pose.step);
      pose.step = (pose.step + 1) % actionLength;
      // Finish a pending gesture promptly when the child asks for a wave.
      timer = setTimeout(tick, pose.wavePending ? 28 : 65);
    };
    const sync = () => {
      clearTimeout(timer);
      if (AppState.currentState === 'active') tick();
    };
    const subscription = AppState.addEventListener('change', sync);
    sync();
    return () => { clearTimeout(timer); subscription.remove(); };
  }, [animated]);

  return animated ? frame : 0;
}

export function BuddyPortrait({ friend, shown }: { friend: Buddy; shown: boolean }) {
  const reducedMotion = useReducedMotion();
  const rise = useRef(new Animated.Value(0)).current;
  const [size, setSize] = useState(0);
  const frame = useBuddyFrame(shown, !reducedMotion);
  const { background, poses, detailedPoses } = artwork[friend];
  const sheet = PixelRatio.getPixelSizeForLayoutSize(size) > standardFramePixels ? detailedPoses : poses;

  useEffect(() => {
    const target = shown ? 1 : 0;
    if (reducedMotion) {
      rise.setValue(target);
      return;
    }
    const animation = Animated.timing(rise, {
      toValue: target, duration: 680, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [reducedMotion, rise, shown]);

  return <View pointerEvents="none" style={styles.scene} onLayout={e => setSize(e.nativeEvent.layout.width)}>
    <Image accessible={false} source={background} style={styles.background} />
    {size > 0 && <Animated.View style={[styles.viewport, {
      transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [size * 0.35, 0] }) }],
    }]}>
      <Image accessible={false} resizeMode="stretch" fadeDuration={0} source={sheet} style={{
        position: 'absolute', left: -(frame % columns) * size, top: -Math.floor(frame / columns) * size,
        width: columns * size, height: columns * size,
      }} />
    </Animated.View>}
  </View>;
}

const styles = StyleSheet.create({
  scene: { width: '100%', aspectRatio: 1, overflow: 'hidden' },
  background: { width: '100%', height: '100%' },
  viewport: { ...StyleSheet.absoluteFill, overflow: 'hidden', direction: 'ltr' },
});
