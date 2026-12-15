import { useState, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text } from './AppText';
import { translateText } from '../localization';
import { useAppStore } from '../store/useAppStore';
import { playUiSound } from '../services/uiSoundEvents';
import { colors, radius, space } from '../theme/tokens';

type AccordionProps = PropsWithChildren<{
  title: string;
  variant?: 'default' | 'highlight';
  defaultExpanded?: boolean;
}>;

export function Accordion({ title, variant = 'default', defaultExpanded = false, children }: AccordionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const language = useAppStore(state => state.language);
  return <View style={[styles.card, variant === 'highlight' && styles.highlight]}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={translateText(title, language)}
      accessibilityState={{ expanded }}
      onPress={() => { playUiSound('pop'); setExpanded(value => !value); }}
      style={({ pressed }) => [styles.header, pressed && styles.pressed]}
    >
      <Text style={styles.title}>{title}</Text>
      <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Path d={expanded ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} fill="none" stroke={colors.ink} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
    </Pressable>
    {expanded && <View style={styles.body}>{children}</View>}
  </View>;
}

const styles = StyleSheet.create({
  card: { width: '100%', borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, overflow: 'hidden' },
  highlight: { backgroundColor: colors.cream, borderColor: colors.yellow },
  header: { minHeight: 56, padding: space.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  pressed: { opacity: 0.75 },
  title: { flex: 1, flexShrink: 1, fontSize: 21, fontWeight: '900', color: colors.ink },
  body: { padding: space.md, paddingTop: 0, gap: space.sm },
});
