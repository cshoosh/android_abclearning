import { useEffect, useRef, useState } from 'react';
import { requireOptionalNativeModule } from 'expo';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { router, useIsFocused } from 'expo-router';
import { Text } from '../../components/AppText';
import { BigButton } from '../../components/ui';
import { translateText, isRTL } from '../../localization';
import { useAppStore } from '../../store/useAppStore';
import { friends, habitatCopy, type Friend } from '../friends-playground/friends';
import { downloadPercentage } from './downloadProgress';
import { deliveryErrorStatus } from './deliveryError';

const game = requireOptionalNativeModule<{
  addListener(event: 'onDownloadProgress', listener: (event: { downloaded: number; total: number }) => void): { remove(): void };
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
  const [status, setStatus] = useState<'opening' | 'download' | 'downloadError' | 'storeRequired' | 'error'>('opening');
  const failed = status === 'error' || status === 'downloadError' || status === 'storeRequired';
  const [progress, setProgress] = useState<number | null>(null);
  const language = useAppStore((s) => s.language);
  useEffect(() => {
    const subscription = game?.addListener('onDownloadProgress', ({ downloaded, total }) => {
      setProgress(downloadPercentage(downloaded, total));
    });
    return () => subscription?.remove();
  }, []);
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
            setProgress(null);
            setStatus('download');
            await game.prepare();
            if (!mounted) return;
          }
        } catch (error) {
          if (mounted) setStatus(deliveryErrorStatus(error));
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
      {!failed && (status !== 'download' || progress === null) && <ActivityIndicator color="#fff4dc" />}
      <Text style={styles.message}>{status === 'opening' ? copy.loading : copy[status]}</Text>
      {status === 'download' && progress !== null && (
        <View accessible accessibilityRole="progressbar"
          accessibilityLabel={translateText(copy.download, language)}
          accessibilityValue={{ min: 0, max: 100, now: progress }} style={styles.progressContainer}>
          <View style={styles.track}><View style={[styles.fill, { width: `${progress}%` }]} /></View>
          <Text style={styles.message}>{new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(progress / 100)}</Text>
        </View>
      )}
      {failed && status !== 'storeRequired' && (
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
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: '#324e42',
  },
  progressContainer: { width: '75%', maxWidth: 320, alignItems: 'center', gap: 8 },
  track: { width: '100%', height: 12, borderRadius: 6, backgroundColor: '#71867a', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6, backgroundColor: '#f7c86a' },
  message: { color: '#fff4dc', fontSize: 16, fontWeight: '700', lineHeight: 24, textAlign: 'center', maxWidth: 440 },
});
