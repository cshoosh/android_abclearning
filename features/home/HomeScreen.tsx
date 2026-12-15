import { activityAnalytics } from '../../services/analytics';
import { Text } from '../../components/AppText';
import React from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { router } from 'expo-router';
import { ActivityTile, BigButton, LanguageSwitcher, RewardBanner, Screen, SectionTitle } from '../../components/ui';
import { avatarOptions } from '../../data/content';
import { activityCategories, dailyActivity } from '../../data/activityCatalog';
import { BuddyWelcome } from './BuddyWelcome';
import { useAppStore } from '../../store/useAppStore';
import { colors } from '../../theme/tokens';
import { gridColumns } from '../../domain/access';
import { speak } from '../../services/audio';
import { AnimalIllustration } from '../../components/AnimalIllustration';
import { GooglePlayDownloadButton } from '../../components/GooglePlayDownloadButton';
import { isRTL, translateText } from '../../localization';
import { LaunchSplash } from '../../components/LaunchSplash';
import { VisualAsset } from '../../components/visualAssets';
import { FeaturedActivitiesBanner } from './FeaturedActivitiesBanner';

export default function Home() {
  const state = useAppStore();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const soundEnabled = state.voice || state.music || state.effects;
  const avatarAnimal = avatarOptions.find(animal => animal.emoji === state.avatar);
  if (!state.hydrated) return <LaunchSplash />;
  if (!state.onboarded) return <BuddyWelcome />;
  return <Screen>
    <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <View style={{ flex: 1, minWidth: 0 }}><LanguageSwitcher inline /></View>
      <Pressable accessibilityRole="button" onPress={() => router.push('/parent-gate')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff', borderRadius: 17 }}><VisualAsset emoji="👨‍👩‍👧" size={24} /><Text style={{ fontSize: 15, fontWeight: '900', color: colors.ink }}>Parent</Text></Pressable>
    </View>
    <View style={{ width: '100%', flexDirection: landscape ? 'row' : 'column', alignItems: 'flex-start', gap: 14 }}>
      <View style={{ width: landscape ? '38%' : '100%', gap: landscape ? 12 : 8 }}>
        <View style={{ width: '100%', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><View style={{ flex: 1 }}><Text style={{ fontSize: 13, fontWeight: '800', color: colors.muted }}>HELLO, LITTLE EXPLORER</Text><Text style={{ fontSize: 25, fontWeight: '900', color: colors.ink }}>Welcome to ABC Friends!</Text></View><Pressable accessibilityRole="switch" accessibilityLabel={translateText(soundEnabled ? 'Sound off' : 'Sound on', state.language)} accessibilityState={{ checked: soundEnabled }} onPress={() => { const enabled = !soundEnabled; state.patch({ voice: enabled, music: enabled, effects: enabled }); }} style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><VisualAsset emoji={soundEnabled ? '🔊' : '🔇'} size={26} /></Pressable>{!landscape && <RewardBanner onPress={() => router.push('/stickers')} />}</View>
        {landscape && <RewardBanner onPress={() => router.push('/stickers')} />}
        <Pressable onPress={() => speak(`Hello ${state.nickname || 'friend'}! Let’s learn and play together.`, state.voice, state.language)} style={{ width: '100%', backgroundColor: '#DFF5FF', borderRadius: 30, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: landscape ? 150 : 120, overflow: 'hidden' }}><View style={{ flex: 1 }}><Text style={{ fontSize: 20, fontWeight: '900', color: colors.ink }}>{translateText(`Hi, ${state.nickname || avatarAnimal?.name || 'friend'}!`, state.language)}</Text><Text style={{ fontSize: 14, color: '#42667A', fontWeight: '700', marginTop: 4 }}>Tap a picture and let’s play.</Text><View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 }}><VisualAsset emoji="🔊" size={17} /><Text style={{ fontSize: 12, color: '#42667A' }}>Tap me to hear a hello!</Text></View></View>{avatarAnimal ? <AnimalIllustration name={avatarAnimal.name} emoji={avatarAnimal.emoji} size={88} /> : <VisualAsset emoji={state.avatar} size={74} />}<VisualAsset emoji="☁️" size={35} /></Pressable>
        <BigButton
          label={dailyActivity.title}
          emoji="🌟"
          color={colors.yellow}
          onPress={() => router.push('/adventure')}
        />
      </View>
      <View style={{ width: landscape ? '60%' : '100%', gap: 14 }}>
        {(!state.premium || __DEV__) && <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${translateText('Unlock every activity', state.language)}. ${translateText('Ask a grown-up to open the Parent area.', state.language)}`}
          onPress={() => { activityAnalytics.locked(); router.push('/parent-gate?next=premium'); }}
          style={({ pressed }) => ({
            width: '100%',
            minHeight: 74,
            paddingHorizontal: 18,
            paddingVertical: 12,
            borderRadius: 24,
            backgroundColor: colors.navy,
            borderWidth: 2,
            borderColor: colors.yellow,
            shadowColor: colors.navy,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 4,
            flexDirection: 'row',
            direction: isRTL(state.language) ? 'rtl' : 'ltr',
            alignItems: 'center',
            gap: 12,
            opacity: pressed ? 0.86 : 1,
          })}
        >
          <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' }}><VisualAsset emoji="💎" size={34} /></View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '900' }}>{translateText('Unlock every activity', state.language)}</Text>
            <Text style={{ color: '#D5E4EB', fontSize: 12, fontWeight: '700' }}>{translateText('Ask a grown-up to open the Parent area.', state.language)}</Text>
          </View>
          <View style={{ width: 36, height: 36, borderRadius: 14, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path d={isRTL(state.language) ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke={colors.ink} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
        </Pressable>}
        <FeaturedActivitiesBanner />
        <SectionTitle>Explore activities</SectionTitle>
        <View style={{ width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>{activityCategories.map((category, index) => <ActivityTile
          key={category.id} index={index} columnCount={gridColumns(landscape ? width * 0.6 - 32 : width - 32)} title={category.title} subtitle={category.subtitle}
          emoji={category.emoji} color={category.color}
          onPress={() => router.push({ pathname: '/activity-category', params: { category: category.id } })}
        />)}</View>
        <GooglePlayDownloadButton />
      </View>
    </View>
  </Screen>;
}
