import { analyticsAvailable } from '../services/analytics';
import { privacyPolicyContent } from '../data/privacyPolicy';
import { colors, radius, space } from '../theme/tokens';
import { Linking, StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../components/AppText';
import { ParentPage } from '../components/ParentPage';
import { BigButton, Header } from '../components/ui';
import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';

export default function Privacy() {
  const language = useAppStore(state => state.language);

  const enabled = useAppStore(state => state.analyticsEnabled);
  const consent = useAppStore(state => state.setAnalyticsConsent);

  return (
    <ParentPage>
      <Header title="Privacy & Help" />
      <View style={{ width: '100%', padding: 20, borderRadius: 23, backgroundColor: '#E2F5E5', gap: 10 }}>
        <Text style={{ fontSize: 20, fontWeight: '900', color: '#19334D' }}>Privacy-first by design</Text>
        <Text style={{ fontSize: 14, color: '#526E7E', lineHeight: 21 }}>
          {translateText('No child account is required. A child’s optional nickname, avatar, settings, and learning progress stay on this device.', language)}
        </Text>
      </View>
      <View style={styles.analyticsCard}>
        <Text style={styles.title}>Basic app health counts</Text>
        <Text style={styles.body}>Separately, the Android app sends basic usage and error totals without an installation ID, child profile, answers or error messages. These counts help keep the app working and are independent of this choice.</Text>
      </View>
      {analyticsAvailable && <View style={styles.analyticsCard}>
        <Text style={styles.title}>Optional usage analytics</Text>
        <Text style={styles.body}>{privacyPolicyContent.sections[0].paragraphs[0].en}</Text>
        <View style={styles.control}>
          <Text style={styles.status}>{enabled ? 'Usage analytics is on' : 'Usage analytics is off'}</Text>
          <Switch accessibilityLabel={translateText('Share usage analytics', language)} value={enabled} onValueChange={value => consent(value)} />
        </View>
      </View>}
      <BigButton
        label={translateText('Read Privacy Policy', language)}
        emoji="📄"
        onPress={() => router.push('/privacy-policy')}
        color="#DFF3FC"
      />
      <BigButton
        label={translateText('Email privacy support', language)}
        emoji="✉️"
        onPress={() => void Linking.openURL('mailto:info@021labs.online?subject=ABC%20Kids%20Privacy%20Request')}
        color="#FFF0C5"
      />
      <Text style={{ fontSize: 13, color: '#526E7E', textAlign: 'center' }}>info@021labs.online</Text>
    </ParentPage>
  );
}

const styles = StyleSheet.create({
  analyticsCard: { width: '100%', padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.white, gap: space.md },
  title: { fontSize: 20, fontWeight: '900', color: colors.ink },
  body: { fontSize: 14, lineHeight: 22, color: colors.muted },
  control: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, gap: space.md },
  status: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.ink },
});
