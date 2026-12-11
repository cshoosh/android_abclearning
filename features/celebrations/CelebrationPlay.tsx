import { activityAnalytics } from '../../services/analytics';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, { BounceIn, cancelAnimation, Easing, FadeIn, FadeInDown, LinearTransition, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Text } from '../../components/AppText';
import { AnimalIllustration } from '../../components/AnimalIllustration';
import { getVisualSource } from '../../components/visualAssets';
import { VisualAsset } from '../../components/visualAssets';
import { Header, Screen } from '../../components/ui';
import { useAppStore } from '../../store/useAppStore';
import { playUiSound } from '../../services/uiSoundEvents';
import { speak } from '../../services/audio';
import { translateText } from '../../localization';
import { colors } from '../../theme/tokens';
import { createConfettiBurst, celebrationScenes, type CelebrationScene, type ConfettiParticle } from './celebrationData';

const celebrationBurstAnimation = require('../../assets/lottie/celebration-burst.json');

type Burst = { id: number; x: number; y: number; particles: ConfettiParticle[] };

export function CelebrationPlay() {
  const { width, height } = useWindowDimensions();
  const state = useAppStore();
  const [sceneId, setSceneId] = useState<CelebrationScene['id']>('birthday');
  const [burst, setBurst] = useState<Burst | null>(null);
  const scene = celebrationScenes.find(item => item.id === sceneId) ?? celebrationScenes[0];
  const landscape = width > height;
  const stageHeight = landscape ? Math.max(270, Math.min(390, height * 0.58)) : Math.max(340, Math.min(490, height * 0.56));

  useEffect(() => {
    if (!burst) return;
    const timeout = setTimeout(() => setBurst(current => current?.id === burst.id ? null : current), 1100);
    return () => clearTimeout(timeout);
  }, [burst]);

  function celebrate(event: GestureResponderEvent) {
    activityAnalytics.action('confetti');
    const { locationX, locationY } = event.nativeEvent;
    setBurst({ id: Date.now(), x: locationX, y: locationY, particles: createConfettiBurst() });
    playUiSound('pop');
    speak(translateText(scene.cheer, state.language), state.voice, state.language, 'encouraging');
  }

  return <Screen>
    <Header title="Celebrate with friends" />
    <Text style={{ width: '100%', fontSize: 16, lineHeight: 22, fontWeight: '800', color: '#526C7B', textAlign: 'center' }}>
      Pick a party, then tap anywhere to send confetti flying!
    </Text>

    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ width: '100%', flexGrow: 0 }} contentContainerStyle={{ alignItems: 'center', gap: 9, paddingHorizontal: 4, paddingVertical: 3 }}>
      {celebrationScenes.map(item => <Pressable
        key={item.id}
        accessibilityRole="button"
        accessibilityState={{ selected: sceneId === item.id }}
        accessibilityLabel={translateText(item.title, state.language)}
        onPress={() => { playUiSound('pop'); setSceneId(item.id); setBurst(null); }}
        style={{ minHeight: 48, paddingHorizontal: 15, borderRadius: 19, backgroundColor: sceneId === item.id ? colors.ink : '#FFFFFF', borderWidth: 2, borderColor: sceneId === item.id ? colors.ink : '#E3EEF3', flexDirection: 'row', alignItems: 'center', gap: 7 }}
      >
        <VisualAsset emoji={item.emoji} size={24} />
        <Text style={{ fontSize: 14, fontWeight: '900', color: sceneId === item.id ? '#FFFFFF' : colors.ink }}>{item.id === 'birthday' ? 'Birthday' : item.id === 'friendship' ? 'Friends' : 'Great job'}</Text>
      </Pressable>)}
    </ScrollView>

    <Animated.View key={scene.id} entering={FadeIn.duration(180)} layout={LinearTransition.duration(180)} style={{ width: '100%', height: stageHeight, borderRadius: 32, backgroundColor: scene.color, overflow: 'hidden', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 20 }}>
      {scene.decorations.map((decoration, index) => <FloatingDecoration key={`${scene.id}-${decoration}`} emoji={decoration} index={index} />)}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><VisualAsset emoji="🎉" size={22} /><Text style={{ fontSize: 13, fontWeight: '900', letterSpacing: 1, color: '#607989' }}>{translateText(scene.id === 'birthday' ? 'A DAY TO CELEBRATE' : scene.id === 'friendship' ? 'SIDE BY SIDE' : 'YOU ARE A STAR', state.language)}</Text><VisualAsset emoji="🎉" size={22} /></View>
      <View pointerEvents="none" style={{ width: '100%', alignItems: 'center', gap: 4 }}>
        <Text style={{ fontSize: landscape ? 25 : 28, fontWeight: '900', color: '#19334D', textAlign: 'center' }}>{scene.title}</Text>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#526C7B', textAlign: 'center' }}>{scene.subtitle}</Text>
      </View>

      <View pointerEvents="none" style={{ width: '100%', flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: landscape ? 10 : 5 }}>
        {scene.animals.map((name, index) => {
          const animalInfo = getAnimalInfo(name);
          return <Animated.View key={`${scene.id}-${name}`} entering={BounceIn.delay(index * 75).duration(350)} style={{ alignItems: 'center', gap: 2, transform: [{ rotate: `${(index - 1.5) * 4}deg` }] }}>
            <View style={{ width: landscape ? 74 : 66, height: landscape ? 74 : 66, borderRadius: 26, backgroundColor: '#FFFFFFCC', alignItems: 'center', justifyContent: 'center' }}>
              <AnimalIllustration name={animalInfo.name} emoji={animalInfo.emoji} size={landscape ? 54 : 48} />
            </View>
            <Text style={{ fontSize: 11, fontWeight: '900', color: '#35586B' }}>{animalInfo.name}</Text>
          </Animated.View>;
        })}
      </View>

      <View pointerEvents="none" style={{ paddingHorizontal: 22, paddingVertical: 8, borderRadius: 24, backgroundColor: '#FFFFFFD9', flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <VisualAsset emoji={scene.emoji} size={landscape ? 40 : 48} />
        <Text style={{ fontSize: 13, fontWeight: '900', color: '#35586B' }}>Tap for a surprise!</Text>
        <VisualAsset emoji="✨" size={28} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={translateText(`Make a confetti burst for ${scene.title}`, state.language)}
        onPress={celebrate}
        style={{ ...StyleSheetAbsoluteFill }}
      />
      {burst && <ConfettiBurst key={burst.id} x={burst.x} y={burst.y} width={width} height={stageHeight} particles={burst.particles} />}
    </Animated.View>

    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
      <Text style={{ fontSize: 13, fontWeight: '800', color: '#687B89', textAlign: 'center' }}>
        Every tap makes a brand-new confetti explosion! 🎊
      </Text>
      <VisualAsset emoji="🎊" size={20} />
    </View>
  </Screen>;
}

const StyleSheetAbsoluteFill = { position: 'absolute' as const, top: 0, right: 0, bottom: 0, left: 0 };

function ConfettiBurst({ x, y, width, height, particles }: { x: number; y: number; width: number; height: number; particles: ConfettiParticle[] }) {
  const burstWidth = Math.max(width * 1.45, 420);
  const burstHeight = Math.max(height * 1.3, 440);
  return <View pointerEvents="none" style={{ ...StyleSheetAbsoluteFill, zIndex: 4 }}>
    <LottieView source={celebrationBurstAnimation} autoPlay loop={false} resizeMode="cover" style={{ position: 'absolute', left: x - burstWidth / 2, top: y - burstHeight / 2, width: burstWidth, height: burstHeight }} />
    {particles.map((particle, index) => <ConfettiParticleView key={index} x={x} y={y} particle={particle} index={index} />)}
    <Animated.Image source={getVisualSource('✨')} resizeMode="contain" entering={BounceIn.duration(280)} style={{ position: 'absolute', left: x - 18, top: y - 22, width: 38, height: 38 }} />
  </View>;
}

function ConfettiParticleView({ x, y, particle, index }: { x: number; y: number; particle: ConfettiParticle; index: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(index % 5 * 12, withTiming(1, { duration: 820, easing: Easing.out(Easing.cubic) }));
    return () => cancelAnimation(progress);
  }, [index, progress]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: particle.dx * progress.value },
      { translateY: particle.dy * progress.value },
      { rotate: `${particle.rotate * progress.value}deg` },
      { scale: 1 - progress.value * 0.3 },
    ],
  }));
  return <Animated.View style={[style, { position: 'absolute', left: x, top: y, width: particle.width, height: particle.height, borderRadius: index % 3 === 0 ? 99 : 3, backgroundColor: particle.color }]} />;
}

function FloatingDecoration({ emoji, index }: { emoji: string; index: number }) {
  const offset = useSharedValue(0);
  useEffect(() => {
    offset.value = withDelay(index * 130, withRepeat(withSequence(
      withTiming(-8, { duration: 700 + index * 80, easing: Easing.inOut(Easing.ease) }),
      withTiming(8, { duration: 700 + index * 80, easing: Easing.inOut(Easing.ease) }),
    ), -1, true));
    return () => cancelAnimation(offset);
  }, [index, offset]);
  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  const positions = [
    { top: 48, left: 19 },
    { top: 51, right: 20 },
    { bottom: 82, left: 19 },
    { bottom: 82, right: 20 },
  ];
  return <Animated.Image source={getVisualSource(emoji)} resizeMode="contain" entering={FadeInDown.delay(index * 60).duration(300)} style={[floatStyle, { position: 'absolute', ...positions[index], width: 28, height: 28, zIndex: 1 }]} />;
}

function getAnimalInfo(name: string) {
  const animals: Record<string, { name: string; emoji: string }> = {
    Lion: { name: 'Lion', emoji: '🦁' }, Panda: { name: 'Panda', emoji: '🐼' }, Monkey: { name: 'Monkey', emoji: '🐵' }, Giraffe: { name: 'Giraffe', emoji: '🦒' },
    Elephant: { name: 'Elephant', emoji: '🐘' }, Rabbit: { name: 'Rabbit', emoji: '🐰' }, Cat: { name: 'Cat', emoji: '🐱' }, Koala: { name: 'Koala', emoji: '🐨' },
    Zebra: { name: 'Zebra', emoji: '🦓' }, Frog: { name: 'Frog', emoji: '🐸' }, Bear: { name: 'Bear', emoji: '🐻' }, Owl: { name: 'Owl', emoji: '🦉' },
  };
  return animals[name] ?? { name, emoji: '🐾' };
}
