import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../components/AppText';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { AnimalSoundPlayback } from '../components/AnimalSoundPlayback';
import { BigButton, Header, Screen } from '../components/ui';
import { speak } from '../services/audio';
import { useAppStore } from '../store/useAppStore';
import { storybook } from '../theme/tokens';

const bandFriends = [
  { name: 'Lion', emoji: '🦁', color: '#FFE497' },
  { name: 'Elephant', emoji: '🐘', color: '#D7EDFF' },
  { name: 'Monkey', emoji: '🐵', color: '#F8D6B8' },
  { name: 'Frog', emoji: '🐸', color: '#D7F4D3' },
  { name: 'Bear', emoji: '🐻', color: '#F1DCCB' },
  { name: 'Zebra', emoji: '🦓', color: '#E8F1ED' },
] as const;

export default function AnimalBand() {
  const { voice, language, reward, premium } = useAppStore();
  const [sequence, setSequence] = useState<string[]>([]);
  const [sound, setSound] = useState<{ name: string; id: number } | null>(null);
  const [playback, setPlayback] = useState<{ items: string[]; index: number } | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const playbackFriend = playback ? bandFriends.find(item => item.name === playback.items[playback.index]) : null;

  useEffect(() => {
    if (!playback) return;
    const timer = setTimeout(() => {
      setPlayback(current => current && current.index + 1 < current.items.length
        ? { ...current, index: current.index + 1 }
        : null);
    }, 1800);
    return () => clearTimeout(timer);
  }, [playback]);

  const playFriend = (name: string) => {
    setSound({ name, id: Date.now() });
    setSequence(current => [...current.slice(-5), name]);
  };
  const finish = () => {
    if (sequence.length < 3 || playback) return;
    if (!celebrated) reward('animal-band');
    setCelebrated(true);
    setSound(null);
    setPlayback({ items: [...sequence], index: 0 });
    speak('Here comes your animal band!', voice, language);
  };

  return (
    <Screen>
      <Header title="Animal Band" />
      {playbackFriend
        ? <AnimalSoundPlayback key={`band-${playback?.index}-${playbackFriend.name}`} animalName={playbackFriend.name} enabled maxDurationMs={1750} />
        : sound && <AnimalSoundPlayback key={sound.id} animalName={sound.name} enabled />}
      <View style={{ width: '100%', maxWidth: 680, gap: 14 }}>
        <View style={{ alignItems: 'center', padding: 18, borderRadius: 32, backgroundColor: storybook.lilac, borderWidth: 3, borderColor: storybook.outline, gap: 6 }}>
          <Text translate={false} style={{ fontSize: 34 }}>🎵  🎶  🎵</Text>
          <Text style={{ fontSize: 22, fontWeight: '900', color: storybook.ink }}>Make your own animal music!</Text>
          <Text style={{ fontSize: 13, fontWeight: '800', color: storybook.ink, textAlign: 'center' }}>Tap friends to add their sounds to your band.</Text>
        </View>

        <View style={{ minHeight: 108, padding: 12, borderRadius: 25, backgroundColor: storybook.paper, borderWidth: 3, borderColor: storybook.outline, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 7 }}>
          {sequence.length ? sequence.map((name, index) => {
            const friend = bandFriends.find(item => item.name === name)!;
            return <Pressable key={`${name}-${index}`} accessibilityRole="button" accessibilityLabel={`Remove ${name} from your band`} onPress={() => setSequence(current => current.filter((_, itemIndex) => itemIndex !== index))} style={{ width: 48, height: 55, borderRadius: 17, backgroundColor: friend.color, borderWidth: 2, borderColor: storybook.outline, alignItems: 'center', justifyContent: 'center' }}>
              <Text translate={false} style={{ fontSize: 25 }}>{friend.emoji}</Text>
            </Pressable>;
          }) : <Text style={{ fontSize: 14, fontWeight: '800', color: '#657282', textAlign: 'center' }}>Your music stage is waiting for its first friend.</Text>}
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 }}>
          {bandFriends.map((friend, index) => {
            const locked = !premium && index >= 3;
            return <Pressable key={friend.name} accessibilityRole="button" accessibilityLabel={locked ? `${friend.name}, Premium animal sound. Ask a grown-up to unlock.` : `Add ${friend.name} sound to your band`} onPress={() => locked ? router.push('/parent-gate?next=premium') : playFriend(friend.name)} style={({ pressed }) => ({ width: '30%', minHeight: 110, padding: 8, borderRadius: 24, backgroundColor: friend.color, borderWidth: 3, borderColor: storybook.outline, alignItems: 'center', justifyContent: 'center', gap: 2, transform: [{ scale: pressed ? 0.93 : 1 }], shadowColor: storybook.outline, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 0, elevation: 3 })}>
              {locked ? <Text translate={false} style={{ fontSize: 46 }}>🔒</Text> : <AnimalIllustration name={friend.name} emoji={friend.emoji} size={62} />}
              <Text style={{ fontSize: 12, fontWeight: '900', color: storybook.ink }}>{friend.name}</Text>
              {locked && <Text style={{ fontSize: 9, fontWeight: '900', color: '#8A6B13' }}>PREMIUM</Text>}
            </Pressable>;
          })}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 9 }}>
          <BigButton label="Clear stage" emoji="🧹" color="#FFFFFF" onPress={() => { setSequence([]); setCelebrated(false); }} />
          <BigButton label={playback ? 'Playing my band' : 'Play my band'} emoji={playback ? '🎵' : '🎉'} color={storybook.sun} onPress={finish} />
        </View>
        <Text style={{ fontSize: 12, fontWeight: '700', textAlign: 'center', color: '#657282' }}>{premium ? 'All six animal sounds are unlocked.' : 'Three animal sounds are free. Ask a grown-up to unlock the full band.'}{' '}{sequence.length < 3 ? `Add ${3 - sequence.length} more ${3 - sequence.length === 1 ? 'friend' : 'friends'} to finish your band.` : 'Tap a friend in your band to remove it, or add more sounds.'}</Text>
      </View>
    </Screen>
  );
}
