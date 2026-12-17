import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text } from '../AppText';
import { TokenPicture } from './LearningUI';
import { pieceCountMessage, type LearningToken, type SortBin } from '../../domain/earlyLearning';
import { translateText, type AppLanguage } from '../../localization';
import { colors, radius, space } from '../../theme/tokens';

export function SortingBasket({ bin, pieces, selected, disabled, language, onPress }: {
  bin: SortBin; pieces: LearningToken[]; selected: boolean; disabled: boolean;
  language: AppLanguage; onPress(): void;
}) {
  return <Pressable accessibilityRole="button"
    accessibilityLabel={translateText(`Put the piece in ${bin.label}`, language)}
    accessibilityState={{ disabled, selected }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.basket, selected && styles.selected, pressed && styles.pressed]}>
    <View style={styles.label}><TokenPicture token={bin.token} size={34} /><Text style={styles.name}>{bin.label}</Text></View>
    <View style={styles.tray}>
      <Svg width="100%" height="100%" viewBox="0 0 160 110" preserveAspectRatio="none" style={StyleSheet.absoluteFill} accessible={false}>
        <Path d="M8 22 L23 100 Q80 112 137 100 L152 22 Z" fill={colors.cream} stroke={colors.navy} strokeWidth={3} />
        <Path d="M8 22 Q80 4 152 22 M40 32 L47 94 M80 28 V98 M120 32 L113 94 M18 52 H142 M23 78 H137" fill="none" stroke={colors.orange} strokeWidth={2} />
      </Svg>
      <View style={styles.pieces}>{pieces.map((piece, index) => <TokenPicture key={index} token={piece} size={28} />)}</View>
    </View>
    <Text style={styles.count}>{translateText(pieceCountMessage(pieces.length), language)}</Text>
  </Pressable>;
}
const styles = StyleSheet.create({
  basket: { flex: 1, minHeight: 175, padding: space.sm, borderRadius: radius.lg, borderWidth: 3, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', gap: space.xs },
  selected: { borderColor: colors.green, backgroundColor: '#DDF4E4' },
  pressed: { opacity: 0.85 },
  label: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  name: { fontSize: 17, fontWeight: '900', color: colors.ink, textAlign: 'center', flexShrink: 1 },
  tray: { width: '100%', height: 100, justifyContent: 'center', alignItems: 'center' },
  pieces: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.xs, paddingHorizontal: space.sm },
  count: { fontSize: 14, fontWeight: '800', color: colors.muted, textAlign: 'center' },
});
