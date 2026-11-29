import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../components/AppText';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { BigButton, Header, Screen } from '../components/ui';
import { animals } from '../data/content';
import { speak } from '../services/audio';
import { useAppStore } from '../store/useAppStore';
import { storybook } from '../theme/tokens';
import { translateText } from '../localization';
import { VisualAsset } from '../components/visualAssets';

const friends = ['Bear', 'Rabbit', 'Frog', 'Monkey', 'Zebra', 'Panda'] as const;
const places = [
  { name: 'the Sunny Garden', emoji: '🌼' },
  { name: 'the Rainbow Lake', emoji: '🌈' },
  { name: 'the Moonlit Jungle', emoji: '🌙' },
] as const;
const treasures = [
  { name: 'a singing golden star', emoji: '⭐' },
  { name: 'a tiny magic drum', emoji: '🥁' },
  { name: 'a bright red balloon', emoji: '🎈' },
] as const;

export default function StoryMaker() {
  const { voice, language, reward, premium } = useAppStore();
  const [friend, setFriend] = useState<string | null>(null);
  const [place, setPlace] = useState<typeof places[number] | null>(null);
  const [treasure, setTreasure] = useState<typeof treasures[number] | null>(null);
  const [read, setRead] = useState(false);
  const step = !friend ? 0 : !place ? 1 : !treasure ? 2 : 3;
  const story = friend && place && treasure
    ? `One bright day, ${friend} went to ${place.name}. There, ${friend} found ${treasure.name}! They shared the surprise with their friends, and everyone danced all the way home.`
    : '';
  const localizedStory = translateText(story, language);

  const restart = () => { setFriend(null); setPlace(null); setTreasure(null); setRead(false); };

  return (
    <Screen>
      <Header title="Build a Little Story" />
      <View style={{ width: '100%', maxWidth: 680, gap: 15 }}>
        <View style={{ padding: 16, borderRadius: 28, backgroundColor: storybook.sun, borderWidth: 3, borderColor: storybook.outline, gap: 5 }}>
          <Text style={{ fontSize: 21, fontWeight: '900', color: storybook.ink }}>You are the story maker!</Text>
          <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '800', color: storybook.ink }}>{step < 3 ? ['Who is your story about?', 'Where will your friend go?', 'What will your friend find?'][step] : 'Your very own story is ready!'}</Text>
          <View style={{ flexDirection: 'row', gap: 7, marginTop: 4 }}>
            {[0, 1, 2].map(index => <View key={index} style={{ height: 8, flex: 1, borderRadius: 5, backgroundColor: index < step ? storybook.leaf : '#FFFFFF', borderWidth: 1, borderColor: storybook.outline }} />)}
          </View>
        </View>

        {step === 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 }}>
          {friends.map(name => {
            const animal = animals.find(item => item.name === name)!;
            const locked = !premium && friends.indexOf(name) >= 3;
            return <ChoiceCard key={name} label={name} emoji={animal.emoji} locked={locked} onPress={() => locked ? router.push('/parent-gate?next=premium') : setFriend(name)} />;
          })}
        </View>}
        {step === 1 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 }}>
          {places.map((item, index) => {
            const locked = !premium && index > 0;
            return <ChoiceCard key={item.name} label={item.name.replace('the ', '')} emoji={item.emoji} locked={locked} onPress={() => locked ? router.push('/parent-gate?next=premium') : setPlace(item)} />;
          })}
        </View>}
        {step === 2 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 }}>
          {treasures.map((item, index) => {
            const locked = !premium && index > 0;
            return <ChoiceCard key={item.name} label={item.name} emoji={item.emoji} locked={locked} onPress={() => locked ? router.push('/parent-gate?next=premium') : setTreasure(item)} />;
          })}
        </View>}

        {step === 3 && friend && place && treasure && (
          <View style={{ alignItems: 'center', padding: 18, borderRadius: 32, backgroundColor: storybook.sky, borderWidth: 3, borderColor: storybook.outline, gap: 12, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 134, gap: 4 }}>
              <AnimalIllustration name={friend} emoji={animals.find(item => item.name === friend)?.emoji ?? '🐻'} size={105} />
              <VisualAsset emoji={treasure.emoji} size={58} />
            </View>
            <View style={{ width: '100%', padding: 16, borderRadius: 24, backgroundColor: storybook.paper, borderWidth: 3, borderColor: storybook.outline }}>
              <Text style={{ fontSize: 16, lineHeight: 24, fontWeight: '800', color: storybook.ink, textAlign: 'center' }}>{localizedStory}</Text>
            </View>
            <BigButton label={read ? 'Read it again' : 'Read my story'} emoji="🔊" color={storybook.sun} onPress={() => { setRead(true); speak(localizedStory, voice, language); if (!read) reward('story-maker'); }} />
            <Pressable accessibilityRole="button" onPress={restart} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, padding: 12 }}><Text style={{ fontSize: 14, fontWeight: '900', color: storybook.ink }}>Make another story</Text><VisualAsset emoji="✨" size={20} /></Pressable>
          </View>
        )}
        {step > 0 && step < 3 && <Pressable accessibilityRole="button" onPress={() => { if (step === 1) setFriend(null); if (step === 2) setPlace(null); }} style={{ alignSelf: 'center', padding: 10 }}><Text style={{ fontSize: 13, fontWeight: '800', color: '#526C7B' }}>‹ Back</Text></Pressable>}
      </View>
    </Screen>
  );
}

function ChoiceCard({ label, emoji, locked = false, onPress }: { label: string; emoji: string; locked?: boolean; onPress: () => void }) {
  const language = useAppStore(state => state.language);
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(locked ? `${label}, Premium choice. Ask a grown-up to unlock.` : label, language)} onPress={onPress} style={({ pressed }) => ({ width: '47%', minHeight: 116, padding: 10, borderRadius: 25, borderWidth: 3, borderColor: storybook.outline, backgroundColor: storybook.paper, alignItems: 'center', justifyContent: 'center', gap: 5, transform: [{ scale: pressed ? 0.95 : 1 }], shadowColor: storybook.outline, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 0, elevation: 3 })}>
    {locked ? <VisualAsset emoji="🔒" size={48} /> : animals.some(item => item.name === label) ? <AnimalIllustration name={label} emoji={emoji} size={60} /> : <VisualAsset emoji={emoji} size={52} />}
    <Text style={{ fontSize: 13, lineHeight: 17, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{label}</Text>
    {locked && <Text style={{ fontSize: 10, fontWeight: '900', color: '#8A6B13' }}>PREMIUM</Text>}
  </Pressable>;
}
