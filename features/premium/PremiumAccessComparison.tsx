import { Accordion } from '../../components/Accordion';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/AppText';
import { VisualAsset } from '../../components/visualAssets';
import { colors, radius, space } from '../../theme/tokens';
import {
  comparisonHeadings, freeLearningCopy, premiumActivityTitles, premiumExtrasCopy,
} from './accessComparison';

function BenefitRows({ items }: { items: readonly string[] }) {
  return <View style={styles.rows}>{items.map(item => (
    <View key={item} style={styles.row}>
      <View accessible={false}><VisualAsset emoji="✓" size={18} /></View>
      <Text style={styles.benefit}>{item}</Text>
    </View>
  ))}</View>;
}

export function PremiumAccessComparison() {
  return <View style={styles.comparison}>
    <Accordion title={comparisonHeadings.free}>
      <Text style={styles.description}>{comparisonHeadings.freeDescription}</Text>
      <BenefitRows items={freeLearningCopy} />
    </Accordion>
    <Accordion title={comparisonHeadings.premium} variant="highlight">
      <Text style={styles.description}>{comparisonHeadings.premiumDescription}</Text>
      <Text accessibilityRole="header" style={styles.sectionTitle}>{comparisonHeadings.activities}</Text>
      <View style={styles.chips}>{premiumActivityTitles.map(title => (
        <View key={title} style={styles.chip}><Text style={styles.chipText}>{title}</Text></View>
      ))}</View>
      <Text accessibilityRole="header" style={styles.sectionTitle}>{comparisonHeadings.extras}</Text>
      <BenefitRows items={premiumExtrasCopy} />
    </Accordion>
  </View>;
}

const styles = StyleSheet.create({
  comparison: { width: '100%', gap: space.md },
  description: { fontSize: 14, lineHeight: 21, color: colors.muted },
  sectionTitle: { marginTop: space.xs, fontSize: 16, fontWeight: '800', color: colors.ink },
  rows: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  benefit: { flex: 1, flexShrink: 1, fontSize: 14, lineHeight: 21, fontWeight: '600', color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  chip: { maxWidth: '100%', paddingHorizontal: space.sm, paddingVertical: space.xs, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  chipText: { flexShrink: 1, fontSize: 13, lineHeight: 19, fontWeight: '700', color: colors.ink },
});
