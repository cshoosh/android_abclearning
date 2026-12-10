import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';
import { Linking, Platform, Pressable, View } from 'react-native';
import { Text } from './AppText';
import { googlePlayStoreUrl } from '../services/sharing';
import { colors } from '../theme/tokens';

export function GooglePlayDownloadButton() {
  const language = useAppStore(state => state.language);
  if (Platform.OS !== 'web') return null;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={translateText('Download ABC Friends from Google Play', language)}
      accessibilityHint={translateText('Opens the ABC Friends listing on Google Play', language)}
      onPress={() => void Linking.openURL(googlePlayStoreUrl)}
      style={({ pressed }) => ({
        minHeight: 58,
        width: '100%',
        maxWidth: 320,
        paddingHorizontal: 18,
        borderRadius: 18,
        backgroundColor: colors.ink,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        opacity: pressed ? 0.82 : 1,
      })}
    >
      <View style={{ width: 26, height: 26, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#34A853', fontSize: 24, fontWeight: '900' }}>▶</Text>
      </View>
      <View>
        <Text style={{ color: '#D5E4EB', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>
          GET IT ON
        </Text>
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900' }}>
          Google Play
        </Text>
      </View>
    </Pressable>
  );
}
