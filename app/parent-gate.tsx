import { activityAnalytics } from '../services/analytics';
import { Text } from '../components/AppText';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { Header, Screen } from '../components/ui';
import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';
import { VisualAsset } from '../components/visualAssets';

export default function ParentGate() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [holding, setHolding] = useState(false);
  const [ready, setReady] = useState(false);
  const unlock = useAppStore(state => state.unlockParent);
  const language = useAppStore(state => state.language);
  const { next } = useLocalSearchParams<{ next?: string }>();

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function start() {
    if (timer.current) return;
    activityAnalytics.gate('hold_start');
    setHolding(true);
    setReady(false);
    timer.current = setTimeout(() => {
      timer.current = null;
      setReady(true);
      activityAnalytics.gate('unlocked');
      unlock();
      const destination = next === 'analytics' ? '/parent-data-sharing' : next === 'voice-settings' ? '/parent-settings' : next === 'premium' ? '/parent-premium' : '/parent';
      router.dismissTo(Platform.OS === 'web' ? '/play' : '/');
      router.push(destination);
    }, 3000);
  }

  function stop() {
    setHolding(false);
    if (timer.current) {
      activityAnalytics.gate('hold_cancel');
      clearTimeout(timer.current);
      timer.current = null;
    }
  }

  return <Screen scroll={false}>
    <Header title="Grown-ups" />
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 22, width: '100%' }}>
      <VisualAsset emoji="👨‍👩‍👧" size={78} />
      <Text style={{ fontSize: 25, fontWeight: '900', color: '#19334D', textAlign: 'center' }}>Parent Gate</Text>
      <Text style={{ fontSize: 16, fontWeight: '700', color: '#627C8B', textAlign: 'center', maxWidth: 360 }}>For a grown-up: press and hold the button for 3 seconds.</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={translateText('Press and hold to enter parent area', language)}
        onPressIn={start}
        onPressOut={stop}
        style={{ width: 210, height: 210, borderRadius: 105, backgroundColor: holding ? '#FFCA52' : '#6CCB8A', alignItems: 'center', justifyContent: 'center', borderWidth: 8, borderColor: '#fff', elevation: 5 }}
      >
        <VisualAsset emoji={holding ? '⏳' : '🔒'} size={60} />
        <Text style={{ fontSize: 17, fontWeight: '900', color: '#19334D', marginTop: 8 }}>{holding ? 'Hold…' : 'Hold here'}</Text>
      </Pressable>
      <Text style={{ fontSize: 13, color: '#708592' }}>{ready ? 'Opening parent area…' : 'Children can keep enjoying the activities.'}</Text>
    </View>
  </Screen>;
}
