import { useEffect, useRef, useState } from 'react';
import { requireOptionalNativeModule } from 'expo';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { router, useIsFocused } from 'expo-router';
import { Text } from '../../components/AppText';
import { BigButton } from '../../components/ui';
import { translateText, isRTL } from '../../localization';
import { useAppStore } from '../../store/useAppStore';
import { friends, habitatCopy, type Friend } from '../friends-playground/friends';

const game = requireOptionalNativeModule<{
  isInstalled(): Promise<boolean>;
  prepare(): Promise<void>;
  open(labels: Record<string, string>, effects: boolean, rtl: boolean): Promise<void>;
}>('NativeLionGrove');

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/friends-playground');
}

export default function LionGrove({ friend = friends[0] }: { friend?: Friend }) {
  const copy = habitatCopy(friend);
  const hydrated = useAppStore((s) => s.hydrated);
  const [status, setStatus] = useState<'opening' | 'download' | 'downloadError' | 'error'>('opening');
  const failed = status === 'error' || status === 'downloadError';
  const [attempt, retry] = useState(0);
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState !== 'background');
  useEffect(() => {
    const events = AppState.addEventListener('change', (value) => setActive(value === 'active'));
    return () => events.remove();
  }, []);
  const session = useRef<Promise<void> | null>(null);
  useEffect(() => {
    if (!hydrated || !focused || !active) return;
    let mounted = true;
    const { language, effects } = useAppStore.getState();
    const entries = Object.entries({ ...habitatCopy(friend), back: 'Back' });
    const labels = Object.fromEntries(
      entries.map(([key, text]) => [key, translateText(text, language)]),
    );
    if (!game) {
      setStatus('error');
      return;
    }
    async function enter() {
      if (!game) return;
      if (!session.current) {
        try {
          const installed = await game.isInstalled();
          if (!mounted) return;
          if (!installed) {
            setStatus('download');
            await game.prepare();
            if (!mounted) return;
          }
        } catch {
          if (mounted) setStatus('downloadError');
          return;
        }
        setStatus('opening');
        session.current = game.open({ ...labels, habitat: friend.id }, effects, isRTL(language));
      }
      try {
        await session.current;
        if (mounted) leave();
      } catch {
        if (mounted) setStatus('error');
      }
    }
    void enter();
    return () => {
      mounted = false;
    };
  }, [hydrated, attempt, focused, active, friend]);
  return (
    <View style={styles.screen}>
      {!failed && <ActivityIndicator color="#fff4dc" />}
      <Text style={styles.message}>{status === 'opening' ? copy.loading : copy[status]}</Text>
      {failed && (
        <BigButton
          label={copy.retry}
          onPress={() => {
            session.current = null;
            setStatus('opening');
            retry((value) => value + 1);
          }}
        />
      )}
      {(failed || status === 'download') && <BigButton label="Back" onPress={leave} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#324e42',
  },
  message: { color: '#fff4dc', fontSize: 16, fontWeight: '700' },
});
