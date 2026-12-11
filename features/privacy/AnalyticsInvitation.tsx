import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/AppText';
import { BigButton } from '../../components/ui';
import { useAnalyticsInvitation } from '../../hooks/useAnalyticsInvitation';
import { colors, radius, space } from '../../theme/tokens';
export function AnalyticsInvitation({ onDone }: { onDone?: () => void }) {
  const invitation = useAnalyticsInvitation();
  if (!invitation.visible) return null;
  return <View style={styles.card}>
    <Text style={styles.title}>A little help from grown-ups?</Text>
    <Text style={styles.body}>Help us make ABC Friends better by sharing optional activity details. A grown-up can review what is shared. Play works either way.</Text>
    <BigButton label="Review sharing" color={colors.sky} onPress={() => { invitation.review(); onDone?.(); }} />
    <BigButton label="Not now" color={colors.cream} onPress={() => { invitation.dismiss(); onDone?.(); }} />
  </View>;
}
const styles = StyleSheet.create({
  card: { width: '100%', padding: space.lg, gap: space.md, backgroundColor: colors.white, borderRadius: radius.lg },
  title: { color: colors.ink, fontSize: 23, fontWeight: '900' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 24 },
});
