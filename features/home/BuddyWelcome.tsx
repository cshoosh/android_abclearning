import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AnimalSoundPlayback } from '../../components/AnimalSoundPlayback';
import { Text } from '../../components/AppText';
import { GooglePlayDownloadButton } from '../../components/GooglePlayDownloadButton';
import { BigButton, LanguageSwitcher, Screen } from '../../components/ui';
import { avatarOptions } from '../../data/content';
import { translateText } from '../../localization';
import { useAppStore } from '../../store/useAppStore';
import { colors, radius, space } from '../../theme/tokens';

const portraits = {
  Lion: {
    hello: require('../../assets/first-play/lion-hello.jpg'),
    peek: require('../../assets/first-play/lion-peek.jpg'),
  },
  Rabbit: {
    hello: require('../../assets/first-play/rabbit-hello.jpg'),
    peek: require('../../assets/first-play/rabbit-peek.jpg'),
  },
};
type Friend = keyof typeof portraits;
const friends = avatarOptions.filter((animal): animal is typeof animal & { name: Friend } =>
  animal.name === 'Lion' || animal.name === 'Rabbit');

export function BuddyWelcome() {
  const { language, effects, music, voice, patch } = useAppStore();
  const [turn, setTurn] = useState<{ friend: Friend; avatar: string; shown: boolean; audible: boolean; count: number } | null>(null);
  const sound = effects || music || voice;

  return <Screen>
    <View style={styles.controls}>
      <View style={styles.language}><LanguageSwitcher inline /></View>
      <BigButton small emoji={sound ? '🔊' : '🔇'} label={sound ? 'Sound off' : 'Sound on'}
        onPress={() => {
          setTurn(previous => previous && { ...previous, audible: false });
          patch({ effects: !sound, music: !sound, voice: !sound });
        }} />
    </View>
    <View style={styles.stage}>
      <Text accessibilityRole="header" style={styles.title}>Choose a friend</Text>
      <Text style={styles.hint}>Tap a friend to play peekaboo!</Text>
      <View style={styles.friends}>
        {friends.map(({ name, emoji }) => {
          const selected = turn?.friend === name;
          return <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected }}
            accessibilityLabel={translateText(name, language)}
            onPress={() => {
              setTurn(previous => ({
                friend: name,
                avatar: emoji,
                audible: effects,
                shown: previous?.friend === name ? !previous.shown : true,
                count: (previous?.count ?? 0) + 1,
              }));
            }}
            style={({ pressed }) => [styles.friend, selected && styles.selected, pressed && styles.pressed]}>
            <Image accessible={false} source={portraits[name][selected && turn.shown ? 'hello' : 'peek']} style={styles.portrait} />
            <Text style={styles.name}>{name}</Text>
          </Pressable>;
        })}
      </View>
      {turn && <BigButton label="Let’s play!" emoji="➡️" onPress={() => patch({ avatar: turn.avatar, onboarded: true })} />}
    </View>
    <GooglePlayDownloadButton />
    {turn?.audible && effects && <AnimalSoundPlayback key={turn.count} animalName={turn.friend} enabled={effects} maxDurationMs={1200} />}
  </Screen>;
}

const styles = StyleSheet.create({
  controls: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  language: { flex: 1 },
  stage: { width: '100%', maxWidth: 580, alignSelf: 'center', alignItems: 'center', gap: space.md, paddingVertical: space.lg },
  title: { color: colors.ink, fontSize: 32, fontWeight: '900', textAlign: 'center' },
  hint: { color: colors.navy, fontSize: 19, fontWeight: '700', textAlign: 'center' },
  friends: { width: '100%', flexDirection: 'row', gap: space.sm },
  friend: { flex: 1, overflow: 'hidden', backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 4, borderColor: colors.white },
  selected: { borderColor: colors.navy },
  pressed: { opacity: 0.9 },
  portrait: { width: '100%', aspectRatio: 1 },
  name: { textAlign: 'center', paddingVertical: space.sm, fontSize: 20, fontWeight: '800', color: colors.ink },
});
