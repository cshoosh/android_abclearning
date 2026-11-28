import { Text } from '../../components/AppText';
import React, { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { ActivityTile, BigButton, LanguageSwitcher, RewardBanner, Screen, SectionTitle } from '../../components/ui';
import { activities, avatarOptions } from '../../data/content';
import { AvatarPicker } from '../../components/AvatarPicker';
import { useAppStore } from '../../store/useAppStore';
import { colors } from '../../theme/tokens';
import { speak } from '../../services/audio';
import { LionMascot } from '../../components/LionMascot';
import { AnimalIllustration } from '../../components/AnimalIllustration';
import { GooglePlayDownloadButton } from '../../components/GooglePlayDownloadButton';
import { translateText } from '../../localization';
import { IntroVideo } from '../../components/IntroVideo';

export default function Home() {
  const state = useAppStore();
  const [page, setPage] = useState(0);
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const soundEnabled = state.voice || state.music || state.effects;
  const avatarAnimal = avatarOptions.find(animal => animal.emoji === state.avatar);
  if (!state.hydrated) return <Screen><LionMascot size={84} /><Text style={{ fontSize: 22, fontWeight: '900' }}>Getting our jungle ready…</Text></Screen>;
  if (!state.onboarded) return <Screen scroll={false}><LanguageSwitcher /><View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%', gap: 22 }}>
    {page === 0 ? <IntroVideo language={state.language} /> : avatarAnimal ? <AnimalIllustration name={avatarAnimal.name} emoji={avatarAnimal.emoji} size={108} /> : <Text style={{ fontSize: 88 }}>{state.avatar}</Text>}
    <Text style={{ fontSize: 34, fontWeight: '900', color: colors.ink, textAlign: 'center' }}>{page === 0 ? "Let’s Learn!" : page === 1 ? 'Choose a friend' : 'Sound on?'}</Text>
    <Text style={{ fontSize: 17, color: colors.muted, textAlign: 'center', fontWeight: '700' }}>{page === 0 ? 'A happy little world of letters and animals. Tap the speaker to watch quietly.' : page === 1 ? 'Pick an animal to be your little buddy.' : 'You can change this later with a grown-up.'}</Text>
    {page === 1 && <AvatarPicker selectedAvatar={state.avatar} onSelect={avatar => state.patch({ avatar })} />}
    {page === 2 && <View style={{ flexDirection: 'row', gap: 12 }}><BigButton label="Sound on" emoji="🔊" onPress={() => state.patch({ voice: true, music: true, effects: true })} color={colors.green} /><BigButton label="Sound off" emoji="🔇" onPress={() => state.patch({ voice: false, music: false, effects: false })} color="#D9EAF2" /></View>}
    <BigButton label={page < 2 ? 'Next' : 'Let’s play!'} emoji={page < 2 ? '✨' : '🎉'} onPress={() => page < 2 ? setPage(page + 1) : state.patch({ onboarded: true })} color={colors.yellow} attention />
    <GooglePlayDownloadButton />
  </View></Screen>;
  return <Screen>
    <LanguageSwitcher />
    <View style={{ width: '100%', flexDirection: landscape ? 'row' : 'column', alignItems: 'flex-start', gap: landscape ? 14 : 8 }}>
      <View style={{ width: landscape ? '38%' : '100%', gap: landscape ? 12 : 8 }}>
        <View style={{ width: '100%', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><View style={{ flex: 1 }}><Text style={{ fontSize: 13, fontWeight: '800', color: colors.muted }}>HELLO, LITTLE EXPLORER</Text><Text style={{ fontSize: 25, fontWeight: '900', color: colors.ink }}>Welcome to ABC Friends!</Text></View><Pressable accessibilityRole="switch" accessibilityLabel={translateText(soundEnabled ? 'Sound off' : 'Sound on', state.language)} accessibilityState={{ checked: soundEnabled }} onPress={() => { const enabled = !soundEnabled; state.patch({ voice: enabled, music: enabled, effects: enabled }); }} style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22 }}>{soundEnabled ? '🔊' : '🔇'}</Text></Pressable>{!landscape && <RewardBanner onPress={() => router.push('/stickers')} />}</View>
        {landscape && <RewardBanner onPress={() => router.push('/stickers')} />}
        <Pressable onPress={() => speak(`Hello ${state.nickname || 'friend'}! Let’s learn and play together.`, state.voice, state.language)} style={{ width: '100%', backgroundColor: '#DFF5FF', borderRadius: 30, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: landscape ? 150 : 120, overflow: 'hidden' }}><View style={{ flex: 1 }}><Text style={{ fontSize: 20, fontWeight: '900', color: colors.ink }}>{translateText(`Hi, ${state.nickname || state.avatar}!`, state.language)}</Text><Text style={{ fontSize: 14, color: '#42667A', fontWeight: '700', marginTop: 4 }}>Tap a picture and let’s play.</Text><Text style={{ fontSize: 12, color: '#42667A', marginTop: 8 }}>🔊 Tap me to hear a hello!</Text></View>{avatarAnimal ? <AnimalIllustration name={avatarAnimal.name} emoji={avatarAnimal.emoji} size={88} /> : <Text style={{ fontSize: 78 }}>{state.avatar}</Text>}<Text style={{ position: 'absolute', right: 12, top: 9, fontSize: 27 }}>☁️</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/adventure')} style={({ pressed }) => ({ width: '100%', minHeight: 86, backgroundColor: '#FFF1C7', borderRadius: 25, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text translate={false}>🌟</Text>
              <Text style={{ fontSize: 17, fontWeight: '900', color: colors.ink }}>Today's 5-minute adventure</Text>
            </View>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#607989' }}>A little learning journey for today.</Text>
          </View>
          <Text style={{ fontSize: 34 }}>➡️</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/teach-lion')} style={({ pressed }) => ({ width: '100%', minHeight: 78, backgroundColor: '#DDF4FF', borderRadius: 25, padding: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ fontSize: 17, fontWeight: '900', color: colors.ink }}>Teach the Lion!</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#42667A' }}>He makes silly mistakes. Can you help?</Text>
          </View>
          <Text translate={false} style={{ fontSize: 31 }}>🦁 🎓</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/story-maker')} style={({ pressed }) => ({ width: '100%', minHeight: 78, backgroundColor: '#F1E5FF', borderRadius: 25, padding: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ fontSize: 17, fontWeight: '900', color: colors.ink }}>Build a Little Story</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#526C7B' }}>Pick a friend, a place, and a surprise.</Text>
          </View>
          <Text translate={false} style={{ fontSize: 31 }}>📖 ✨</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/animal-band')} style={({ pressed }) => ({ width: '100%', minHeight: 78, backgroundColor: '#D9F0DE', borderRadius: 25, padding: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ fontSize: 17, fontWeight: '900', color: colors.ink }}>Animal Band</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#42667A' }}>Make a song with your animal friends.</Text>
          </View>
          <Text translate={false} style={{ fontSize: 31 }}>🎵 🐸</Text>
        </Pressable>
        <GooglePlayDownloadButton />
      </View>
      <View style={{ width: landscape ? '60%' : '100%' }}>
        <SectionTitle>Choose an activity</SectionTitle><View style={{ width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>{activities.map((item, index) => <ActivityTile key={item.id} index={index} title={item.title} subtitle={item.subtitle} emoji={item.emoji} animalName={item.id === 'animals' ? 'Lion' : undefined} color={item.color} onPress={() => router.push(item.route as never)} />)}</View>
        <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}><Text style={{ fontSize: 12, color: colors.muted, fontWeight: '700' }}>Grown-ups only area</Text><Pressable onPress={() => router.push('/parent-gate')} style={{ padding: 13, backgroundColor: '#fff', borderRadius: 17 }}><Text style={{ fontSize: 15, fontWeight: '900', color: colors.ink }}>👨‍👩‍👧 Parent</Text></Pressable></View>
      </View>
    </View>
  </Screen>;
}
