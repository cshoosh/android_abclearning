import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, Image, Platform, StyleSheet, View } from 'react-native';
import type { Buddy } from './BuddyPortrait';

const artwork = {
  Lion: [require('../../assets/scenes/count-feed-savanna.jpg'), require('../../assets/first-play/lion-sprite.png')],
  Rabbit: [require('../../assets/scenes/count-feed-forest.jpg'), require('../../assets/first-play/rabbit-sprite.png')],
};

// Each gesture starts and ends at rest so a different gesture can follow smoothly.
const gestures = [
  { x: [0, 2, 5, 2, 0], y: [0, 2, -12, 1, 0], tilt: [0, -2, 4, 1, 0], stretch: [1, 0.97, 1.03, 0.98, 1] },
  { x: [0, -5, -7, 3, 0], y: [0, -2, -3, -1, 0], tilt: [0, -6, -8, 3, 0], stretch: [1, 1, 1.01, 1, 1] },
  { x: [0, 1, 2, 1, 0], y: [0, -5, -9, -4, 0], tilt: [0, 3, 5, 2, 0], stretch: [1, 1.02, 1.04, 1.02, 1] },
];
const beats = [0, 0.25, 0.5, 0.75, 1];

function nextGesture(previous: number) {
  const index = (previous + 1 + Math.floor(Math.random() * (gestures.length - 1))) % gestures.length;
  return { index, direction: Math.random() < 0.5 ? -1 : 1, duration: 1150 + Math.round(Math.random() * 850) };
}

export function PlayfulBuddy({ friend, shown }: { friend: Buddy; shown: boolean }) {
  const phase = useRef(new Animated.Value(0)).current;
  const [move, setMove] = useState(() => nextGesture(Math.floor(Math.random() * gestures.length)));
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => setActive(state === 'active'));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!active) return;
    phase.setValue(0);
    const animation = Animated.timing(phase, {
      toValue: 1, duration: move.duration, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web',
    });
    animation.start(({ finished }) => { if (finished) setMove(nextGesture(move.index)); });
    return () => animation.stop();
  }, [active, move, phase]);

  const gesture = gestures[move.index];
  const scale = width / 220;
  const transform = [
    { translateX: phase.interpolate({ inputRange: beats, outputRange: gesture.x.map(x => x * scale * move.direction) }) },
    { translateY: phase.interpolate({ inputRange: beats, outputRange: gesture.y.map(y => (shown ? 0 : width * 0.37) + y * scale * (friend === 'Rabbit' ? 1.25 : 1)) }) },
    { rotate: phase.interpolate({ inputRange: beats, outputRange: gesture.tilt.map(t => ((shown ? 0 : 14) + t * move.direction) + 'deg') }) },
    { scaleY: phase.interpolate({ inputRange: beats, outputRange: gesture.stretch }) },
  ];

  return <View style={StyleSheet.absoluteFill} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
    <Image accessible={false} source={artwork[friend][0]} style={styles.image} />
    <Animated.Image accessible={false} source={artwork[friend][1]} style={[styles.image, { opacity: width ? 1 : 0, transform }]} />
  </View>;
}

const styles = StyleSheet.create({ image: { position: 'absolute', width: '100%', height: '100%' } });
