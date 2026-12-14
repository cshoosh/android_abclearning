import { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useIsFocused } from 'expo-router';
import { Text } from '../../components/AppText';
import { BigButton } from '../../components/ui';
import { isRTL, translateText } from '../../localization';
import { useAppStore } from '../../store/useAppStore';
import { friends, habitatCopy, type Friend } from '../friends-playground/friends';
import GroveFrame from './GroveFrame';
import { loadGrove } from './loadGrove';

export default function LionGrove({ friend = friends[0] }: { friend?: Friend }) {
  const copy = habitatCopy(friend);
  const language = useAppStore((state) => state.language);
  const effects = useAppStore((state) => state.effects && state.hydrated);
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setForeground(state === 'active'),
    );
    return () => subscription.remove();
  }, []);
  const [html, setHtml] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  useEffect(() => {
    let active = true;
    setHtml('');
    setFailed(false);
    loadGrove(language, effects, friend.id)
      .then((document) => {
        if (active) setHtml(document);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [language, effects, attempt, friend.id]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.viewport}>
        {html && !failed ? (
          <GroveFrame
            active={focused && foreground}
            html={html}
            title={translateText(copy.title, language)}
            onRetry={retry}
            onError={() => setFailed(true)}
          />
        ) : (
          <View style={styles.status}>
            <Text style={styles.label}>{failed ? copy.error : copy.loading}</Text>
            {failed && <BigButton label={copy.retry} onPress={retry} small />}
          </View>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={translateText('Back', language)}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/friends-playground'))}
          style={({ pressed }) => [styles.back, isRTL(language) ? styles.right : styles.left, pressed && styles.pressed]}
        >
          <Svg width={28} height={28} viewBox="0 0 24 24" accessible={false}>
            <Path
              d={isRTL(language) ? 'M4 12h15m-6-7 7 7-7 7' : 'M20 12H5m6-7-7 7 7 7'}
              fill="none" stroke="#233e37" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#324e42' },
  viewport: { flex: 1 },
  status: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  back: {
    position: 'absolute',
    top: 12,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eac880',
    backgroundColor: '#fff0c5',
  },
  pressed: { opacity: 0.85 },
  left: { left: 12 },
  right: { right: 12 },
  label: { color: '#fff4dc', fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
