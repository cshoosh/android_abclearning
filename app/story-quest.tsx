import { activityAnalytics } from '../services/analytics';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, Pressable, ScrollView, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeIn, FadeInDown, SlideInLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer } from 'expo-audio';
import { Text } from '../components/AppText';
import { VisualAsset } from '../components/visualAssets';
import { useAppStore } from '../store/useAppStore';
import { speak } from '../services/audio';
import { storybook } from '../theme/tokens';
import { translateText } from '../localization';
import bundledStoryContent from '../story-packs/v1/stories.json';
import { downloadStoryMedia, loadStoryContent, type StoryPackContent, type StoryCopy } from '../services/storyPacks/storyPackService';

type StoryStage = 'library' | 'welcome' | 'path' | 'clue' | 'ending' | 'action' | 'complete';
type PathChoice = 'boat' | 'bridge';
type EndingChoice = 'share' | 'tree';
type StoryId = 'star' | 'shell' | 'picnic';

type StoryDefinition = StoryPackContent['stories'][number] & { image: ImageSourcePropType };
const storyImages: Record<StoryId, ImageSourcePropType> = {
  star: require('../assets/story-quest/covers/lion.png'),
  shell: require('../assets/story-quest/covers/turtle.png'),
  picnic: require('../assets/story-quest/covers/panda.png'),
};
function toStoryDefinitions(content: StoryPackContent): StoryDefinition[] {
  return content.stories.map(story => ({ ...story, id: story.id as StoryId, image: storyImages[story.id as StoryId] }));
}
function storyLine(copy: StoryCopy | undefined, language: string): string {
  const locale = (['ur', 'ko', 'ar'].includes(language) ? language : 'en') as keyof StoryCopy;
  return copy?.[locale] || copy?.en || '';
}

const paths: Array<{ id: PathChoice; title: string; image: ImageSourcePropType; color: string }> = [
  { id: 'boat', title: 'Sail in the leaf boat', image: require('../assets/story-quest/covers/boat.png'), color: '#DDF4FF' },
  { id: 'bridge', title: 'Hop across the log bridge', image: require('../assets/story-quest/covers/log-bridge.png'), color: '#FFE8C7' },
];
const clueChoices = [
  { letter: 'B', image: require('../assets/animals/butterfly.png'), name: 'Butterfly' },
  { letter: 'S', image: require('../assets/shapes/star.png'), name: 'Star' },
  { letter: 'L', image: require('../assets/objects/leaf.png'), name: 'Leaf' },
  { letter: 'M', image: require('../assets/animals/monkey.png'), name: 'Monkey' },
];
const endingImages: Record<StoryId, Record<EndingChoice, ImageSourcePropType>> = {
  star: { share: require('../assets/story-quest/covers/share-light.png'), tree: require('../assets/story-quest/covers/wishing-tree.png') },
  shell: { share: require('../assets/story-quest/actions/turtle-place-pond.png'), tree: require('../assets/story-quest/actions/turtle-place-night-light.png') },
  picnic: { share: require('../assets/story-quest/actions/panda-share-picnic.png'), tree: require('../assets/story-quest/actions/panda-share-basket.png') },
};
const fallbackStoryBundle = bundledStoryContent as StoryPackContent;
const libraryBackground = require('../assets/story-quest/library-background.jpg') as ImageSourcePropType;

function shuffleChoices<T>(items: readonly T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

export default function StoryQuest() {
  const { voice, language, reward } = useAppStore();
  const { width, height } = useWindowDimensions();
  const compact = height < 760;
  const [stage, setStage] = useState<StoryStage>('library');
  const [selectedStoryId, setSelectedStoryId] = useState<StoryId>('star');
  const [chosenPath, setChosenPath] = useState<PathChoice | null>(null);
  const [ending, setEnding] = useState<EndingChoice | null>(null);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [activeClueChoices, setActiveClueChoices] = useState(() => shuffleChoices(clueChoices));
  const [stories, setStories] = useState<StoryDefinition[]>(() => toStoryDefinitions(fallbackStoryBundle));
  const [sceneUri, setSceneUri] = useState<string | null>(null);
  const [routeUris, setRouteUris] = useState<[string | null, string | null]>([null, null]);
  const [musicUri, setMusicUri] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const rewardGiven = useRef(false);
  const isWide = width > 700;
  const story = stories.find(item => item.id === selectedStoryId) ?? stories[0];
  const musicPlayer = useAudioPlayer(musicUri);
  const activePaths = story.id === 'star'
    ? [{ ...paths[0], image: routeUris[0] ? { uri: routeUris[0] } : paths[0].image }, { ...paths[1], image: routeUris[1] ? { uri: routeUris[1] } : paths[1].image }]
    : story.id === 'shell'
    ? [{ id: 'boat' as const, title: 'Follow the bubble trail', image: routeUris[0] ? { uri: routeUris[0] } : story.image, color: '#DDF4FF' }, { id: 'bridge' as const, title: 'Step across the lily pads', image: routeUris[1] ? { uri: routeUris[1] } : story.image, color: '#C6F1E8' }]
    : [{ id: 'boat' as const, title: 'Follow the lanterns', image: routeUris[0] ? { uri: routeUris[0] } : story.image, color: '#FFE8B0' }, { id: 'bridge' as const, title: 'Follow the pawprints', image: routeUris[1] ? { uri: routeUris[1] } : story.image, color: '#D9E8FF' }];

  useEffect(() => {
    let active = true;
    void loadStoryContent(fallbackStoryBundle).then(bundle => {
      if (active) setStories(toStoryDefinitions(bundle));
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (stage === 'library' || !musicUri) {
      if (musicUri) musicPlayer.pause();
      return;
    }
    musicPlayer.loop = true;
    musicPlayer.volume = 0.16;
    musicPlayer.play();
  }, [musicPlayer, musicUri, stage]);

  useEffect(() => {
    if (stage !== 'action') return;
    const timeout = setTimeout(() => setStage('complete'), 2600);
    return () => clearTimeout(timeout);
  }, [stage]);

  const clueWord = story.id === 'star' && chosenPath === 'bridge' ? 'LOG' : story.clueWord;
  const clueLetter = clueWord[0];
  const prompt = stage === 'library'
    ? 'Choose a jungle story to play!'
    : stage === 'welcome'
    ? storyLine(story.intro, language)
    : stage === 'path'
      ? storyLine(story.challenge, language)
      : stage === 'clue'
        ? story.cluePrompt
          ? storyLine(story.cluePrompt, language).replace('{word}', clueWord)
          : translateText(`Find the first letter in ${clueWord}.`, language)
        : stage === 'ending'
          ? translateText('Choose an ending for your story.', language)
          : ending === 'share'
            ? storyLine(story.endings.find(item => item.id === ending)?.text, language)
            : storyLine(story.endings.find(item => item.id === 'tree')?.text, language);

  useEffect(() => {
    if (voice) speak(translateText(prompt, language), voice, language);
  }, [language, prompt, voice]);

  function choosePath(id: PathChoice) {
    activityAnalytics.action('story_path');
    setChosenPath(id);
    setActiveClueChoices(shuffleChoices(clueChoices));
    setWrongChoice(null);
    setStage('clue');
  }

  async function chooseStory(id: StoryId) {
    activityAnalytics.action('story_start');
    const analyticsStartedAt = Date.now();
    let analyticsMediaReady = false;
    setSelectedStoryId(id);
    setChosenPath(null);
    setEnding(null);
    setWrongChoice(null);
    setSceneUri(null);
    setRouteUris([null, null]);
    setMusicUri(null);
    setIsDownloading(true);
    setDownloadProgress(0);
    try {
      const weights = id === 'star' ? [0.34, 0.16, 0.16, 0.34] : [0.25, 0.2, 0.2, 0.35];
      const scene = await downloadStoryMedia(id, 'scene', progress => setDownloadProgress(progress * weights[0]));
      if (scene) setSceneUri(scene);
      const first = await downloadStoryMedia(id, 'routeOne', progress => setDownloadProgress(weights[0] + progress * weights[1]));
      const second = await downloadStoryMedia(id, 'routeTwo', progress => setDownloadProgress(weights[0] + weights[1] + progress * weights[2]));
      setRouteUris([first, second]);
      const music = await downloadStoryMedia(id, 'music', progress => setDownloadProgress(1 - weights[3] + progress * weights[3]));
      setMusicUri(music);
      analyticsMediaReady = Boolean(scene && first && second && music);
    } catch {
      setSceneUri(null);
    } finally {
      activityAnalytics.resource(analyticsMediaReady ? 'ready' : 'fallback', Date.now() - analyticsStartedAt);
      setIsDownloading(false);
      setStage('welcome');
    }
  }

  function chooseLetter(letter: string) {
    if (letter !== clueLetter) {
      activityAnalytics.action('retry');
      setWrongChoice(letter);
      speak(translateText('Try again', language), voice, language);
      return;
    }
    setWrongChoice(null);
    speak(translateText('You found the first letter!', language), voice, language);
    setStage('ending');
  }

  function finish(choice: EndingChoice) {
    activityAnalytics.action('story_ending');
    setEnding(choice);
    setStage('action');
    if (!rewardGiven.current) {
      reward('story-quest');
      rewardGiven.current = true;
    }
  }

  function replay() {
    activityAnalytics.action('replay');
    setStage('library');
    setChosenPath(null);
    setEnding(null);
    setWrongChoice(null);
    rewardGiven.current = false;
  }

  function leaveStoryQuest() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  const stages: StoryStage[] = ['library', 'welcome', 'path', 'clue', 'ending', 'action', 'complete'];
  const currentIndex = stages.indexOf(stage);
  const isOutcomeStage = stage === 'action' || stage === 'complete';
  const outcomeImage = endingImages[story.id][ending ?? 'share'];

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
            {stage === 'library' && <Text style={{ fontSize: 12, fontWeight: '900', color: '#59717C', letterSpacing: 1 }}>{translateText('PICK AN ADVENTURE', language)}</Text>}
            {stage === 'welcome' && <Text style={{ fontSize: 12, fontWeight: '900', color: '#59717C', letterSpacing: 1 }}>{translateText('STORY QUEST • JUNGLE MISSION', language)}</Text>}
            <Text style={{ fontSize: stage === 'welcome' ? compact ? 17 : 21 : compact ? 18 : 23, lineHeight: stage === 'welcome' ? compact ? 22 : 27 : compact ? 24 : 30, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(prompt, language)}</Text>
            {stage === 'clue' && <View style={{ flexDirection: 'row', gap: 5 }}>{clueWord.split('').map((letter, index) => <View key={`${letter}-${index}`} style={{ width: 32, height: 38, borderRadius: 10, backgroundColor: index === 0 ? storybook.sun : '#E8F3F5', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22, fontWeight: '900', color: storybook.ink }}>{letter}</Text></View>)}</View>}
          </Animated.View>

          {stage === 'clue' && <Animated.View key={`path-hero-${story.id}-${chosenPath}`} entering={SlideInLeft.duration(650)} style={{ width: '100%', maxWidth: 420, minHeight: compact ? 104 : 140, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <Image source={activePaths.find(path => path.id === chosenPath)?.image ?? story.image} resizeMode="contain" style={{ width: compact ? 90 : 112, height: compact ? 90 : 112 }} />
            <Image source={story.image} resizeMode="contain" style={{ width: compact ? 106 : 132, height: compact ? 98 : 122 }} />
          </Animated.View>}

          {isOutcomeStage && <Animated.View key={`outcome-${story.id}-${ending}`} entering={stage === 'action' ? SlideInLeft.duration(850) : FadeIn.duration(180)} style={{ width: '100%', flexGrow: 1, maxWidth: 720, minHeight: compact ? 225 : 290, alignItems: 'center', justifyContent: 'center' }}>
            <Image source={outcomeImage} resizeMode="contain" style={{ width: '100%', height: compact ? 235 : 300 }} />
          </Animated.View>}

          <View style={{ flexGrow: 1 }} />

          {stage !== 'action' && <Animated.View key={`actions-${stage}`} entering={FadeIn.duration(220)} style={{ width: '100%', maxWidth: 720, gap: 9 }}>
            {stage === 'library' && <View style={{ gap: 8 }}>{stories.map(item => <StoryLibraryChoiceCard key={item.id} label={storyLine(item.title, language)} subtitle={storyLine(item.mission, language)} image={item.image} color={item.id === 'star' ? '#FFE4A3' : item.id === 'shell' ? '#DDF4FF' : '#F5DFF0'} onPress={() => void chooseStory(item.id)} />)}</View>}
            {stage === 'welcome' && <StoryActionCard label="Start this story" color={storybook.sun} onPress={() => setStage('path')} />}
            {stage === 'path' && <View style={{ flexDirection: 'row', gap: 10 }}>{activePaths.map(path => <StoryChoiceCard key={path.id} label={translateText(path.title, language)} image={path.image} color={path.color} onPress={() => choosePath(path.id)} />)}</View>}
            {stage === 'clue' && <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 7 }}>{activeClueChoices.map(choice => <Pressable key={choice.letter} accessibilityRole="button" accessibilityLabel={`${translateText(choice.name, language)}, ${choice.letter}`} accessibilityState={{ selected: wrongChoice === choice.letter }} onPress={() => chooseLetter(choice.letter)} style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: compact ? 76 : 94, maxWidth: 150, borderRadius: 22, borderWidth: 3, borderColor: storybook.outline, backgroundColor: wrongChoice === choice.letter ? '#FFE0D6' : storybook.paper, alignItems: 'center', justifyContent: 'center', gap: 1, transform: [{ scale: pressed ? 0.95 : 1 }] })}><Image source={choice.image} resizeMode="contain" style={{ width: compact ? 38 : 50, height: compact ? 38 : 50 }} /><Text style={{ fontSize: 23, fontWeight: '900', color: storybook.ink }}>{choice.letter}</Text></Pressable>)}</View>}
            {stage === 'ending' && <View style={{ flexDirection: 'row', gap: 10 }}>{story.endings.map(item => <StoryChoiceCard key={item.id} label={storyLine(item.title, language)} image={endingImages[story.id][item.id]} color={item.id === 'share' ? '#FFE4A3' : '#D5EFCB'} onPress={() => finish(item.id)} />)}</View>}
            {stage === 'complete' && <View style={{ gap: 8 }}><View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}><VisualAsset emoji="⭐" size={30} /><VisualAsset emoji="⭐" size={42} /><VisualAsset emoji="⭐" size={30} /></View><StoryActionCard label="Choose another story" image={require('../assets/objects/storybook.png')} color={storybook.sun} onPress={replay} /></View>}
          </Animated.View>}
          {isDownloading && <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(15,35,58,0.72)', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 30 }}><ActivityIndicator size="large" color="#FFE4A3" /><Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '900', textAlign: 'center' }}>{translateText('Getting your story ready…', language)}</Text><Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>{Math.round(downloadProgress * 100)}%</Text></View>}
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

function StoryChoiceCard({ label, subtitle, image, color, onPress }: { label: string; subtitle?: string; image: ImageSourcePropType; color: string; onPress: () => void }) {
  const language = useAppStore(state => state.language);
  const { width } = useWindowDimensions();
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(label, language)} accessibilityHint={subtitle ? translateText(subtitle, language) : undefined} onPress={onPress} style={({ pressed }) => ({ width: width > 700 ? '31%' : '48%', flexGrow: 0, aspectRatio: 0.92, minHeight: 164, padding: 8, borderRadius: 26, backgroundColor: color, borderWidth: 3, borderColor: storybook.outline, alignItems: 'center', justifyContent: 'center', gap: 4, transform: [{ scale: pressed ? 0.96 : 1 }], boxShadow: '0 4px 0 rgba(35,49,73,0.2)' })}><Image source={image} resizeMode="contain" style={{ width: '100%', height: subtitle ? '59%' : '68%' }} /><Text style={{ fontSize: subtitle ? 13 : 14, lineHeight: subtitle ? 16 : 18, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(label, language)}</Text>{subtitle && <Text style={{ fontSize: 10, lineHeight: 12, fontWeight: '700', color: '#59717C', textAlign: 'center' }}>{translateText(subtitle, language)}</Text>}</Pressable>;
}

function StoryLibraryChoiceCard({ label, subtitle, image, color, onPress }: { label: string; subtitle: string; image: ImageSourcePropType; color: string; onPress: () => void }) {
  const language = useAppStore(state => state.language);
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(label, language)} accessibilityHint={translateText(subtitle, language)} onPress={onPress} style={({ pressed }) => ({ minHeight: 78, padding: 8, borderRadius: 22, backgroundColor: color, borderWidth: 3, borderColor: storybook.outline, flexDirection: 'row', alignItems: 'center', gap: 10, transform: [{ scale: pressed ? 0.97 : 1 }], boxShadow: '0 3px 0 rgba(35,49,73,0.18)' })}>
    <Image source={image} resizeMode="contain" style={{ width: 60, height: 60 }} />
    <View style={{ flex: 1, gap: 2 }}>
      <Text numberOfLines={2} style={{ fontSize: 14, lineHeight: 17, fontWeight: '900', color: storybook.ink }}>{translateText(label, language)}</Text>
      <Text numberOfLines={2} style={{ fontSize: 10, lineHeight: 12, fontWeight: '700', color: '#405E72' }}>{translateText(subtitle, language)}</Text>
    </View>
  </Pressable>;
}

function StoryActionCard({ label, image, color, onPress }: { label: string; image?: ImageSourcePropType; color: string; onPress: () => void }) {
  const language = useAppStore(state => state.language);
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(label, language)} onPress={onPress} style={({ pressed }) => ({ minHeight: image ? 90 : 62, paddingHorizontal: image ? 14 : 22, paddingVertical: 7, borderRadius: 24, backgroundColor: color, borderWidth: 3, borderColor: storybook.outline, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, transform: [{ scale: pressed ? 0.97 : 1 }], boxShadow: '0 4px 0 rgba(35,49,73,0.2)' })}>{image && <Image source={image} resizeMode="contain" style={{ width: 82, height: 76 }} />}<Text style={{ flexShrink: 1, fontSize: 16, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(label, language)}</Text></Pressable>;
}
