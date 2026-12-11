import { activityAnalytics } from '../services/analytics';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../components/AppText';
import { translateText } from '../localization';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { AnimalBandVoice } from '../components/AnimalBandVoice';
import { BigButton, Header, Screen } from '../components/ui';
import { generateAnimalGroove, type AnimalGroove } from '../domain/animalBand';
import { useAppStore } from '../store/useAppStore';
import { storybook } from '../theme/tokens';
import { animalBandSamples } from '../services/animalBandSamples';
import { VisualAsset } from '../components/visualAssets';

const bandFriends = [
  { name: 'Lion', emoji: '🦁', color: '#FFE497' },
  { name: 'Elephant', emoji: '🐘', color: '#D7EDFF' },
  { name: 'Monkey', emoji: '🐵', color: '#F8D6B8' },
  { name: 'Frog', emoji: '🐸', color: '#D7F4D3' },
  { name: 'Bear', emoji: '🐻', color: '#F1DCCB' },
  { name: 'Zebra', emoji: '🦓', color: '#E8F1ED' },
] as const;
const tempos = [88, 108, 128] as const;
const beatCount = 8;
const maxBars = 2;
const drumTracks = [
  { name: 'Kick', emoji: '🥁', pattern: [true, false, false, false, true, false, false, false] },
  { name: 'Snare', emoji: '🪘', pattern: [false, false, true, false, false, false, true, false] },
  { name: 'Hat', emoji: '✨', pattern: [true, true, true, true, true, true, true, true] },
] as const;

export default function AnimalBand() {
  const { reward, premium, effects, language } = useAppStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [groove, setGroove] = useState<AnimalGroove>({});
  const [tempo, setTempo] = useState<number>(108);
  const [playhead, setPlayhead] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [drumsOn, setDrumsOn] = useState(true);
  const [triggers, setTriggers] = useState<Record<string, number>>({});
  const [ready, setReady] = useState<string[]>([]);
  const [celebrated, setCelebrated] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedRef = useRef(selected);
  const grooveRef = useRef(groove);
  const tempoRef = useRef(tempo);
  const playingRef = useRef(false);
  const drumsOnRef = useRef(drumsOn);

  selectedRef.current = selected;
  grooveRef.current = groove;
  tempoRef.current = tempo;
  drumsOnRef.current = drumsOn;

  const markReady = useCallback((name: string) => {
    setReady(current => current.includes(name) ? current : [...current, name]);
  }, []);

  const playStep = useCallback((step: number) => {
    if (!playingRef.current) return;
    const beat = step % beatCount;
    setPlayhead(beat);
    setTriggers(current => {
      const next = { ...current };
      selectedRef.current.forEach(name => {
        if (grooveRef.current[name]?.[beat]) next[name] = (next[name] ?? 0) + 1;
      });
      if (drumsOnRef.current) {
        drumTracks.forEach(track => {
          if (track.pattern[beat]) next[track.name] = (next[track.name] ?? 0) + 1;
        });
      }
      return next;
    });

    if (step + 1 >= beatCount * maxBars) {
      playingRef.current = false;
      setPlaying(false);
      setPlayhead(-1);
      return;
    }
    timer.current = setTimeout(() => playStep(step + 1), 60_000 / tempoRef.current / 2);
  }, []);

  useEffect(() => () => {
    playingRef.current = false;
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const toggleFriend = (name: string) => {
    if (playing) stopGroove();
    const included = selected.includes(name);
    const next = included ? selected.filter(item => item !== name) : [...selected, name];
    setSelected(next);
    setGroove(current => {
      const updated = { ...current };
      if (included) delete updated[name];
      else updated[name] = generateAnimalGroove([name])[name];
      return updated;
    });
    if (!included) setTriggers(current => ({ ...current, [name]: (current[name] ?? 0) + 1 }));
    setCelebrated(false);
  };

  const createGroove = () => {
    activityAnalytics.action('groove_generate');
    const next = generateAnimalGroove(selected);
    grooveRef.current = next;
    setGroove(next);
    setCelebrated(false);
  };

  function startGroove() {
    activityAnalytics.action('groove_play');
    if (!allReady || playing || !selected.some(name => groove[name]?.some(Boolean))) return;
    if (!celebrated) reward('animal-band');
    setCelebrated(true);
    playingRef.current = true;
    setPlaying(true);
    playStep(0);
  }

  function stopGroove() {
    activityAnalytics.action('groove_stop');
    playingRef.current = false;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setPlaying(false);
    setPlayhead(-1);
  }

  function toggleBeat(name: string, beat: number) {
    setGroove(current => ({ ...current, [name]: current[name].map((active, index) => index === beat ? !active : active) }));
    grooveRef.current = { ...grooveRef.current, [name]: grooveRef.current[name].map((active, index) => index === beat ? !active : active) };
    setCelebrated(false);
  }

  const visibleFriends = bandFriends.filter((_, index) => premium || index < 3);
  const allReady = selected.length >= 2 && selected.every(name => ready.includes(name)) && (!drumsOn || drumTracks.every(track => ready.includes(track.name)));

  return (
    <Screen>
      <Header title="Animal Band" />
      {visibleFriends.map(friend => <AnimalBandVoice key={friend.name} animalName={friend.name} source={animalBandSamples[friend.name]} trigger={triggers[friend.name] ?? 0} volume={effects ? 0.82 : 0} onReady={markReady} />)}
      {drumTracks.map(track => <AnimalBandVoice key={track.name} animalName={track.name} source={animalBandSamples[track.name]} trigger={triggers[track.name] ?? 0} volume={effects ? track.name === 'Hat' ? 0.18 : 0.42 : 0} onReady={markReady} />)}
      <View style={{ width: '100%', maxWidth: 760, gap: 13 }}>
        <View style={{ alignItems: 'center', padding: 17, borderRadius: 30, backgroundColor: storybook.lilac, borderWidth: 3, borderColor: storybook.outline, gap: 5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><VisualAsset emoji="🎵" size={34} /><VisualAsset emoji="🎶" size={34} /><VisualAsset emoji="🎵" size={34} /></View>
          <Text style={{ fontSize: 22, fontWeight: '900', color: storybook.ink }}>Make a beat with animal sounds!</Text>
          <Text style={{ fontSize: 13, fontWeight: '800', color: storybook.ink, textAlign: 'center' }}>Pick at least two friends. Then tap the beat dots or generate a groove.</Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
          {bandFriends.map((friend, index) => {
            const locked = !premium && index >= 3;
            const active = selected.includes(friend.name);
            return <Pressable key={friend.name} accessibilityRole="button" accessibilityState={{ selected: active, disabled: locked }} accessibilityLabel={translateText(locked ? `${friend.name}, Premium animal sound. Ask a grown-up to unlock.` : `${active ? 'Remove' : 'Add'} ${friend.name} to your groove`, language)} onPress={() => locked ? (activityAnalytics.locked(), router.push('/parent-gate?next=premium')) : toggleFriend(friend.name)} style={({ pressed }) => ({ width: '30%', minHeight: 94, padding: 7, borderRadius: 22, backgroundColor: active ? friend.color : storybook.paper, borderWidth: active ? 4 : 2, borderColor: active ? storybook.outline : '#D7DEE8', alignItems: 'center', justifyContent: 'center', gap: 1, transform: [{ scale: pressed ? 0.94 : 1 }] })}>
              {locked ? <VisualAsset emoji="🔒" size={40} /> : <AnimalIllustration name={friend.name} emoji={friend.emoji} size={53} />}
              <Text style={{ fontSize: 11, fontWeight: '900', color: storybook.ink }}>{friend.name}{locked ? ' · Premium' : active ? ' ✓' : ''}</Text>
            </Pressable>;
          })}
        </View>

        {selected.length > 0 && <View style={{ padding: 12, borderRadius: 24, backgroundColor: storybook.paper, borderWidth: 2, borderColor: storybook.outline, gap: 9 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 15, fontWeight: '900', color: storybook.ink }}>Your beat grid</Text>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              {tempos.map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: tempo === value }} onPress={() => setTempo(value)} style={{ paddingHorizontal: 9, paddingVertical: 6, borderRadius: 14, backgroundColor: tempo === value ? storybook.sun : '#FFFFFF' }}><Text style={{ fontSize: 11, fontWeight: '900', color: storybook.ink }}>{value}</Text></Pressable>)}
            </View>
          </View>
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: drumsOn }} onPress={() => setDrumsOn(value => !value)} style={{ alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 14, backgroundColor: drumsOn ? '#E6E0FF' : '#E9EDF2' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><VisualAsset emoji="🥁" size={18} /><Text style={{ fontSize: 11, fontWeight: '900', color: storybook.ink }}>{drumsOn ? 'Beat kit on · Kick + snare + hats' : 'Beat kit off'}</Text></View>
          </Pressable>
          {selected.map(name => {
            const friend = bandFriends.find(item => item.name === name)!;
            return <View key={name} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 72, flexDirection: 'row', alignItems: 'center', gap: 3 }}><VisualAsset emoji={friend.emoji} size={24} /><Text style={{ fontSize: 11, fontWeight: '900', color: storybook.ink }}>{name}</Text></View>
              {Array.from({ length: beatCount }, (_, beat) => {
                const active = Boolean(groove[name]?.[beat]);
                const current = playhead === beat && playing;
                return <Pressable key={beat} accessibilityRole="button" accessibilityLabel={translateText(`${name}, beat ${beat + 1}, ${active ? 'on' : 'off'}`, language)} accessibilityState={{ checked: active }} onPress={() => toggleBeat(name, beat)} style={{ flex: 1, height: 25, borderRadius: 9, backgroundColor: current ? storybook.berry : active ? friend.color : '#E9EDF2', borderWidth: current ? 2 : 1, borderColor: storybook.outline }} />;
              })}
            </View>;
          })}
          <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 2 }}>
            <BigButton small label="Clear stage" emoji="🧹" color="#FFFFFF" onPress={() => { if (playing) stopGroove(); setSelected([]); setGroove({}); setCelebrated(false); }} />
            <BigButton small label="Surprise groove" emoji="✨" color={storybook.lilac} onPress={createGroove} />
            <BigButton small label={playing ? 'Stop' : 'Play groove'} emoji={playing ? '⏹️' : '▶️'} color={storybook.sun} onPress={playing ? stopGroove : startGroove} />
          </View>
          {!allReady && <Text style={{ fontSize: 11, color: '#657282', textAlign: 'center' }}>Getting the sounds ready…</Text>}
        </View>}

        {!selected.length && <Text style={{ fontSize: 13, fontWeight: '800', textAlign: 'center', color: '#657282' }}>Three animal sounds are free. Premium opens all six sounds and more ways to mix.</Text>}
        {selected.length > 0 && !premium && <Text style={{ fontSize: 11, fontWeight: '700', textAlign: 'center', color: '#657282' }}>Premium unlocks three more animal sounds for your grooves.</Text>}
      </View>
    </Screen>
  );
}
