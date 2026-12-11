import React from 'react';
import { Pressable, StyleSheet, View, type LayoutRectangle } from 'react-native';
import Animated, { Keyframe } from 'react-native-reanimated';
import { Text } from '../../components/AppText';
import { VisualAsset } from '../../components/visualAssets';
import { homeChoices } from '../../data/playActivities';
import { translateText, type AppLanguage } from '../../localization';
import { colors, radius, space } from '../../theme/tokens';

const ripple = new Keyframe({
  0: { transform: [{ scale: 0.7 }], opacity: 0.3 },
  50: { transform: [{ scale: 1.15 }], opacity: 1 },
  100: { transform: [{ scale: 1 }], opacity: 1 },
});
type Props = {
  home: (typeof homeChoices)[number];
  arrived: boolean;
  hint: number;
  disabled: boolean;
  language: AppLanguage;
  onPress: () => void;
  onLayout: (layout: LayoutRectangle) => void;
};

export function HabitatCard({ home, arrived, hint, disabled, language, onPress, onLayout }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={translateText(`${home.name} home`, language)}
      accessibilityState={{ disabled, selected: arrived }}
      disabled={disabled}
      onPress={onPress}
      onLayout={event => onLayout(event.nativeEvent.layout)}
      style={({ pressed }) => [styles.card, (hint > 0 || arrived) && styles.highlight, pressed && styles.pressed]}
    >
      <View style={styles.scene} accessible={false} importantForAccessibility="no-hide-descendants">
        <Animated.View key={`clue-${hint}`} entering={hint > 0 ? ripple.duration(850) : undefined} style={styles.habitat}>
          <VisualAsset emoji={home.emoji} size={78} />
        </Animated.View>

      </View>
      <Text style={styles.label}>{home.name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: '48%', minHeight: 156, padding: space.sm, borderRadius: radius.lg, backgroundColor: colors.cream, borderWidth: 4, borderColor: colors.cream, alignItems: 'center', justifyContent: 'center', gap: space.xs },
  highlight: { borderColor: colors.green },
  pressed: { transform: [{ scale: 0.97 }] },
  scene: { height: 106, width: '100%', alignItems: 'center', justifyContent: 'center' },
  habitat: { opacity: 0.85 },
  label: { fontSize: 20, fontWeight: '900', color: colors.navy, textAlign: 'center' },
});
