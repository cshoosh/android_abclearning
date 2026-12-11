import { AnalyticsInvitation } from '../privacy/AnalyticsInvitation';
import { useAnalyticsInvitation } from '../../hooks/useAnalyticsInvitation';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/AppText';
import { GooglePlayDownloadButton } from '../../components/GooglePlayDownloadButton';
import { BigButton, LanguageSwitcher, Screen } from '../../components/ui';
import { avatarOptions } from '../../data/content';
import { translateText } from '../../localization';
import { useAppStore } from '../../store/useAppStore';
import { requestBackgroundMusicResume } from '../../services/backgroundMusicEvents';
import { colors, radius, space } from '../../theme/tokens';
import { BuddyPortrait, type Buddy } from './BuddyPortrait';

const friends = avatarOptions.filter((animal): animal is typeof animal & { name: Buddy } =>
  animal.name === 'Lion' || animal.name === 'Rabbit');

export function BuddyWelcome() {
  const { language, music, patch } = useAppStore();
  const invitation = useAnalyticsInvitation();
  const [invite, setInvite] = useState(false);
  const finish = () => patch({ onboarded: true });
  const [turn, setTurn] = useState<{ friend: Buddy; avatar: string; shown: boolean } | null>(null);

  if (invite && invitation.visible) return <Screen><AnalyticsInvitation onDone={finish} /></Screen>;

  return <Screen>
    <View style={styles.controls}>
      <View style={styles.language}><LanguageSwitcher inline /></View>
      <BigButton small emoji={music ? '🎵' : '🔇'} label={music ? 'Music off' : 'Music on'}
        onPress={() => {
          patch({ music: !music });
          requestBackgroundMusicResume();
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
              requestBackgroundMusicResume();
              setTurn(previous => ({
                friend: name,
                avatar: emoji,
                shown: previous?.friend === name ? !previous.shown : true,
              }));
            }}
            style={({ pressed }) => [styles.friend, selected && styles.selected, pressed && styles.pressed]}>
            <BuddyPortrait friend={name} shown={selected && turn.shown} />
            <Text style={styles.name}>{name}</Text>
          </Pressable>;
        })}
      </View>
      {turn && <BigButton label="Let’s play!" emoji="➡️" onPress={() => { patch({ avatar: turn.avatar }); if (invitation.visible) setInvite(true); else finish(); }} />}
    </View>
    <GooglePlayDownloadButton />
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
  name: { textAlign: 'center', paddingVertical: space.sm, fontSize: 20, fontWeight: '800', color: colors.ink },
});
