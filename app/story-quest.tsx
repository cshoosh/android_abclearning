import React, { useEffect } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeIn, FadeInDown, SlideInLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer } from 'expo-audio';
import { Text } from '../components/AppText';
import { VisualAsset } from '../components/visualAssets';
import { LaunchSplash } from '../components/LaunchSplash';
import { useAppStore } from '../store/useAppStore';
import { speak } from '../services/audio';
import { storybook } from '../theme/tokens';
import { translateText } from '../localization';
import { isPremiumStory, storyLine, type StoryId, type StoryStage, type StoryEnding } from '../domain/storyQuest';
import { useStoryQuest } from '../hooks/useStoryQuest';
import { StoryArtwork } from '../features/story-quest/StoryArtwork';

const storyImages: Record<StoryId, ImageSourcePropType> = {
  star: require('../assets/story-quest/covers/lion.png'), shell: require('../assets/story-quest/covers/turtle.png'), picnic: require('../assets/story-quest/covers/panda.png'),
  rescue: require('../assets/story-quest/covers/lion.png'), ocean: require('../assets/story-quest/covers/turtle.png'), bedtime: require('../assets/story-quest/covers/panda.png'),
};
const endingImages: Partial<Record<StoryId, Record<StoryEnding, ImageSourcePropType>>> = {
  star: { share: require('../assets/story-quest/covers/share-light.png'), tree: require('../assets/story-quest/covers/wishing-tree.png') },
  shell: { share: require('../assets/story-quest/actions/turtle-place-pond.png'), tree: require('../assets/story-quest/actions/turtle-place-night-light.png') },
  picnic: { share: require('../assets/story-quest/actions/panda-share-picnic.png'), tree: require('../assets/story-quest/actions/panda-share-basket.png') },
};
const libraryBackground = require('../assets/story-quest/library-background.jpg') as ImageSourcePropType;
const boatPicture = require('../assets/story-quest/covers/boat.png');
const bridgePicture = require('../assets/story-quest/covers/log-bridge.png');

export default function StoryQuest() {
  const game = useStoryQuest();
  const { state, stories, story, stage, chosenPath, ending, wrongChoice, activeClueChoices, clueWord, prompt, sceneUri, routeUris, musicUri, chooseStory, choosePath, chooseLetter, finish, replay, start } = game;
  const { voice, language } = state;
  const { width, height } = useWindowDimensions();
  const compact = height < 760;
  const isWide = width > 700;
  const musicPlayer = useAudioPlayer(musicUri);
  useEffect(() => {
    if (stage === 'library' || !musicUri) { musicPlayer.pause(); return; }
    musicPlayer.loop = true; musicPlayer.volume = 0.16; musicPlayer.play();
  }, [musicPlayer, musicUri, stage]);
  const activePaths = story.paths.map((path, index) => ({ ...path, title: storyLine(path.title, language), hasRoutePicture: Boolean(routeUris[index]) || story.id === 'star', image: routeUris[index] ? { uri: routeUris[index]! } : story.id === 'star' ? index === 0 ? boatPicture : bridgePicture : storyImages[story.id], color: index === 0 ? '#DDF4FF' : '#E2F1CC' }));
  if (!state.hydrated) return <LaunchSplash />;
  function leaveStoryQuest() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  const stages: StoryStage[] = ['library', 'welcome', 'path', 'clue', 'ending', 'action', 'complete'];
  const currentIndex = stages.indexOf(stage);
  const isOutcomeStage = stage === 'action' || stage === 'complete';
  const outcomeImage = endingImages[story.id]?.[ending ?? 'share'] ?? storyImages[story.id];

  return (
    <ImageBackground key={sceneUri ?? story.id} source={sceneUri ? { uri: sceneUri } : libraryBackground} resizeMode="cover" style={{ flex: 1, backgroundColor: story.id === 'shell' ? '#075E69' : story.id === 'picnic' ? '#111B47' : '#179DA4' }}>
      <StatusBar hidden />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <ScrollView contentInsetAdjustmentBehavior="automatic" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'flex-start', paddingHorizontal: isWide ? 36 : 18, paddingVertical: compact ? 8 : 18, gap: 10 }}>
          <View style={{ width: '100%', maxWidth: 720, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable accessibilityRole="button" accessibilityLabel={translateText('Leave Story Quest', language)} hitSlop={10} onPress={leaveStoryQuest} style={{ zIndex: 2, elevation: 2, width: 48, height: 48, borderRadius: 24, backgroundColor: storybook.paper, borderWidth: 2, borderColor: storybook.outline, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 25, fontWeight: '900', color: storybook.ink }}>×</Text></Pressable>
            <View style={{ flexDirection: 'row', gap: 7 }} accessibilityLabel={translateText('Adventure progress', language)}>
              {stages.map((item, index) => <View key={item} style={{ width: index === currentIndex ? 32 : 12, height: 12, borderRadius: 8, backgroundColor: index <= currentIndex ? storybook.sun : '#FFFFFF', borderWidth: 2, borderColor: storybook.outline }} />)}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={translateText('Hear the story', language)} onPress={() => speak(translateText(prompt, language), voice, language)} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: storybook.paper, borderWidth: 2, borderColor: storybook.outline, alignItems: 'center', justifyContent: 'center' }}><VisualAsset emoji="🔊" size={25} /></Pressable>
          </View>

          <Animated.View key={`story-${stage}`} entering={FadeInDown.duration(240)} style={{ width: '100%', maxWidth: 720, padding: stage === 'welcome' ? compact ? 10 : 13 : compact ? 11 : 14, borderRadius: 26, backgroundColor: storybook.paper, borderWidth: 3, borderColor: storybook.outline, alignItems: 'center', gap: stage === 'welcome' ? 5 : 7 }}>
            {stage === 'library' && <Text style={{ fontSize: 12, fontWeight: '900', color: '#59717C', letterSpacing: 1 }}>{translateText('Tap a friend', language)}</Text>}
            {stage === 'welcome' && <Text style={{ fontSize: 12, fontWeight: '900', color: '#59717C', letterSpacing: 1 }}>{translateText('Let’s help our friend!', language)}</Text>}
            <Text style={{ fontSize: stage === 'welcome' ? compact ? 17 : 21 : compact ? 18 : 23, lineHeight: stage === 'welcome' ? compact ? 22 : 27 : compact ? 24 : 30, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(prompt, language)}</Text>
            {stage === 'clue' && <View style={{ flexDirection: 'row', gap: 5 }}>{clueWord.split('').map((letter, index) => <View key={`${letter}-${index}`} style={{ width: 32, height: 38, borderRadius: 10, backgroundColor: index === 0 ? storybook.sun : '#E8F3F5', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22, fontWeight: '900', color: storybook.ink }}>{letter}</Text></View>)}</View>}
          </Animated.View>

          {stage === 'welcome' && <View style={{ width: '100%', maxWidth: 480, alignItems: 'center' }}>{isPremiumStory(story.id) ? <StoryArtwork story={story.id} ending={null} /> : <Image source={storyImages[story.id]} style={{ width: compact ? 130 : 190, height: compact ? 130 : 190 }} resizeMode="contain" />}</View>}

          {stage === 'clue' && <Animated.View key={`path-hero-${story.id}-${chosenPath}`} entering={SlideInLeft.duration(650)} style={{ width: '100%', maxWidth: 420, minHeight: compact ? 104 : 140, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            {!activePaths.find(path => path.id === chosenPath)?.hasRoutePicture ? <VisualAsset emoji={activePaths.find(path => path.id === chosenPath)?.emoji ?? '⭐'} size={90} /> : <Image source={activePaths.find(path => path.id === chosenPath)?.image ?? storyImages[story.id]} resizeMode="contain" style={{ width: compact ? 90 : 112, height: compact ? 90 : 112 }} />}
            <Image source={storyImages[story.id]} resizeMode="contain" style={{ width: compact ? 106 : 132, height: compact ? 98 : 122 }} />
          </Animated.View>}

          {isOutcomeStage && <Animated.View key={`outcome-${story.id}-${ending}`} entering={stage === 'action' ? SlideInLeft.duration(850) : FadeIn.duration(180)} style={{ width: '100%', flexGrow: 1, maxWidth: 720, minHeight: compact ? 225 : 290, alignItems: 'center', justifyContent: 'center' }}>
            <>{isPremiumStory(story.id) ? <StoryArtwork story={story.id} ending={ending} /> : <Image source={outcomeImage} resizeMode="contain" style={{ width: '100%', height: compact ? 235 : 300 }} />}</>
          </Animated.View>}

          {stage !== 'library' && <View style={{ flexGrow: 1 }} />}

          {stage !== 'action' && <Animated.View key={`actions-${stage}`} entering={FadeIn.duration(220)} style={{ width: '100%', maxWidth: 720, gap: 9 }}>
            {stage === 'library' && <View style={{ gap: 8 }}>{stories.map(item => <StoryLibraryChoiceCard key={item.id} label={storyLine(item.title, language)} subtitle={storyLine(item.mission, language)} image={storyImages[item.id]} locked={isPremiumStory(item.id) && !state.premium} disabled={isPremiumStory(item.id) && !state.premium && !state.purchaseStatusChecked} color={storybook.storyTiles[item.id]} onPress={() => void chooseStory(item.id)} />)}</View>}
            {stage === 'welcome' && <StoryActionCard label="Let’s go!" color={storybook.sun} onPress={start} />}
            {stage === 'path' && <View style={{ flexDirection: 'row', gap: 10 }}>{activePaths.map(path => <StoryChoiceCard key={path.id} label={translateText(path.title, language)} image={path.image} emoji={path.hasRoutePicture ? undefined : path.emoji} color={path.color} onPress={() => choosePath(path.id)} />)}</View>}
            {stage === 'clue' && <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 7 }}>{activeClueChoices.map(choice => <Pressable key={choice.letter} accessibilityRole="button" accessibilityLabel={`${translateText(choice.name, language)}, ${choice.letter}`} accessibilityState={{ selected: wrongChoice === choice.letter }} onPress={() => chooseLetter(choice.letter)} style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: compact ? 76 : 94, maxWidth: 150, borderRadius: 22, borderWidth: 3, borderColor: storybook.outline, backgroundColor: wrongChoice === choice.letter ? '#FFE0D6' : storybook.paper, alignItems: 'center', justifyContent: 'center', gap: 1, transform: [{ scale: pressed ? 0.95 : 1 }] })}><VisualAsset emoji={choice.emoji} size={compact ? 38 : 50} /><Text style={{ fontSize: 23, fontWeight: '900', color: storybook.ink }}>{choice.letter}</Text></Pressable>)}</View>}
            {stage === 'ending' && <View style={{ flexDirection: 'row', gap: 10 }}>{story.endings.map(item => <StoryChoiceCard key={item.id} label={storyLine(item.title, language)} image={endingImages[story.id]?.[item.id] ?? storyImages[story.id]} emoji={isPremiumStory(story.id) ? item.emoji : undefined} color={item.id === 'share' ? '#FFE4A3' : '#D5EFCB'} onPress={() => finish(item.id)} />)}</View>}
            {stage === 'complete' && <View style={{ gap: 8 }}><View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}><VisualAsset emoji="⭐" size={30} /><VisualAsset emoji="⭐" size={42} /><VisualAsset emoji="⭐" size={30} /></View><StoryActionCard label="Play another story" image={require('../assets/objects/storybook.png')} color={storybook.sun} onPress={replay} /></View>}
          </Animated.View>}

        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

function StoryChoiceCard({ label, subtitle, image, emoji, color, onPress }: { label: string; subtitle?: string; image: ImageSourcePropType; emoji?: string; color: string; onPress: () => void }) {
  const language = useAppStore(state => state.language);
  const { width } = useWindowDimensions();
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(label, language)} accessibilityHint={subtitle ? translateText(subtitle, language) : undefined} onPress={onPress} style={({ pressed }) => ({ width: width > 700 ? '31%' : '48%', flexGrow: 0, aspectRatio: 0.92, minHeight: 164, padding: 8, borderRadius: 26, backgroundColor: color, borderWidth: 3, borderColor: storybook.outline, alignItems: 'center', justifyContent: 'center', gap: 4, transform: [{ scale: pressed ? 0.96 : 1 }], boxShadow: '0 4px 0 rgba(35,49,73,0.2)' })}><>{emoji ? <VisualAsset emoji={emoji} size={82} /> : <Image source={image} resizeMode="contain" style={{ width: '100%', height: subtitle ? '59%' : '68%' }} />}</><Text style={{ fontSize: subtitle ? 13 : 14, lineHeight: subtitle ? 16 : 18, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(label, language)}</Text>{subtitle && <Text style={{ fontSize: 10, lineHeight: 12, fontWeight: '700', color: '#59717C', textAlign: 'center' }}>{translateText(subtitle, language)}</Text>}</Pressable>;
}

function StoryLibraryChoiceCard({ label, subtitle, image, color, onPress, locked, disabled }: { label: string; subtitle: string; image: ImageSourcePropType; color: string; onPress: () => void; locked: boolean; disabled: boolean }) {
  const language = useAppStore(state => state.language);
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(label, language)} accessibilityHint={translateText(locked ? 'Ask a grown-up to open more.' : subtitle, language)} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [libraryStyles.card, { backgroundColor: color, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
    <Image source={image} resizeMode="contain" style={libraryStyles.image} />
    <View style={libraryStyles.copy}>
      <Text numberOfLines={2} style={libraryStyles.title}>{translateText(label, language)}</Text>
      <Text numberOfLines={2} style={libraryStyles.subtitle}>{translateText(subtitle, language)}</Text>
    </View>
    {locked && <View accessible={false}><VisualAsset emoji="🔒" size={22} /></View>}
  </Pressable>;
}

function StoryActionCard({ label, image, color, onPress }: { label: string; image?: ImageSourcePropType; color: string; onPress: () => void }) {
  const language = useAppStore(state => state.language);
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(label, language)} onPress={onPress} style={({ pressed }) => ({ minHeight: image ? 90 : 62, paddingHorizontal: image ? 14 : 22, paddingVertical: 7, borderRadius: 24, backgroundColor: color, borderWidth: 3, borderColor: storybook.outline, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, transform: [{ scale: pressed ? 0.97 : 1 }], boxShadow: '0 4px 0 rgba(35,49,73,0.2)' })}>{image && <Image source={image} resizeMode="contain" style={{ width: 82, height: 76 }} />}<Text style={{ flexShrink: 1, fontSize: 16, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(label, language)}</Text></Pressable>;
}

const libraryStyles = StyleSheet.create({
  card: {
    minHeight: 64, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 18,
    borderWidth: 2, borderColor: storybook.outline, flexDirection: 'row',
    alignItems: 'center', gap: 8, boxShadow: '0 2px 0 rgba(35,49,73,0.18)',
  },
  image: { width: 46, height: 46 },
  copy: { flex: 1, gap: 2 },
  title: { fontSize: 14, lineHeight: 17, fontWeight: '900', color: storybook.ink },
  subtitle: { fontSize: 11, lineHeight: 14, fontWeight: '700', color: '#405E72' },
});
