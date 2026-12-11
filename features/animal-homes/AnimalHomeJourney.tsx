import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { cancelAnimation, Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { AnimalIllustration } from '../../components/AnimalIllustration';

type Point = { x: number; y: number };
type Props = {
  animal: string;
  emoji: string;
  source: Point;
  destination: Point;
  onComplete: () => void;
};

export function AnimalHomeJourney({ animal, emoji, source, destination, onComplete }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    const finish = (completed?: boolean) => {
      'worklet';
      if (completed) runOnJS(onComplete)();
    };
    const arrival = { duration: 1100, easing: Easing.inOut(Easing.cubic) };
    progress.value = withTiming(1, arrival, finish);
    return () => cancelAnimation(progress);
  }, [onComplete, progress]);

  const motion = useAnimatedStyle(() => {
    const travel = Math.min(progress.value, 1);
    const stride = Math.sin(travel * Math.PI * 6) * 7 * (1 - travel);
    return {
      transform: [
        { translateX: source.x + (destination.x - source.x) * travel },
        { translateY: source.y + (destination.y - source.y) * travel - Math.abs(stride) },
        { scale: 1 - travel * 0.2 },
      ],
    };
  });

  return (
    <Animated.View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.animal, motion]}>
      <AnimalIllustration name={animal} emoji={emoji} size={96} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  animal: { position: 'absolute', left: 0, top: 0, width: 96, height: 96, zIndex: 10 },
});
