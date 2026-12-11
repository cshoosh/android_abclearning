import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../../components/AppText';
import { BigButton, Header } from '../../components/ui';
import { ParentPage } from '../../components/ParentPage';
import { useAppStore } from '../../store/useAppStore';
import { analyticsAvailable } from '../../services/analytics';
import { colors, radius, space } from '../../theme/tokens';
import { privacyPolicyContent } from '../../data/privacyPolicy';
export function AnalyticsConsentScreen() {
  const consent = useAppStore(state => state.setAnalyticsConsent);
  function choose(enabled: boolean) { consent(enabled); router.replace('/parent'); }
  return <ParentPage>
    <Header title="Help improve ABC Friends" />
    <View style={styles.card}>
      <Text style={styles.title}>Your choice, for better play</Text>
      <Text style={styles.body}>See which activities families enjoy and where they get stuck. Detailed sharing is off until you choose to allow it.</Text>
      <Text style={styles.body}>{privacyPolicyContent.sections[0].paragraphs[0].en}</Text>
      <Text style={styles.body}>You can change this anytime in Privacy & help. Saying no keeps all learning activities available.</Text>
    </View>
    <View style={styles.card}>
      <Text style={styles.title}>Basic app health counts</Text>
      <Text style={styles.body}>Separately, the Android app sends basic usage and error totals without an installation ID, child profile, answers or error messages. These counts help keep the app working and are independent of this choice.</Text>
      <BigButton label="Read Privacy Policy" color={colors.sky} onPress={() => router.push('/privacy-policy')} />
    </View>
    {analyticsAvailable && <BigButton label="Allow detailed analytics" color={colors.sky} onPress={() => choose(true)} />}
    <BigButton label="Not now" color={colors.cream} onPress={() => choose(false)} />
  </ParentPage>;
}
const styles = StyleSheet.create({
  card: { width: '100%', padding: space.lg, gap: space.md, backgroundColor: colors.white, borderRadius: radius.lg },
  title: { color: colors.ink, fontSize: 21, fontWeight: '900' },
  body: { color: colors.muted, fontSize: 15, lineHeight: 23 },
});
