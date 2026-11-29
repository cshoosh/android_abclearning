import { Text } from '../components/AppText';
import React from 'react';
import { Alert, Platform, Pressable, TextInput, View } from 'react-native';
import { ParentPage } from '../components/ParentPage';
import { BigButton, Header, LanguageSwitcher } from '../components/ui';
import { AvatarPicker } from '../components/AvatarPicker';
import { useAppStore } from '../store/useAppStore';
import { colors } from '../theme/tokens';
import { isRTL, translateText } from '../localization';
import { openTextToSpeechSettings } from '../services/ttsSettings';
import { testSpeechVoice } from '../services/audio';
import { VisualAsset } from '../components/visualAssets';

export default function Settings() {
  const state = useAppStore();
  const audioOptions = [['Voice', 'voice', '🗣️'], ['Music', 'music', '🎵'], ['Sound effects', 'effects', '🔔']] as const;
  return <ParentPage><Header title="Settings" />
    <LanguageSwitcher />
    <Text style={{ fontSize: 16, fontWeight: '900', color: colors.ink, alignSelf: 'flex-start' }}>{translateText('Speech setup', state.language)}</Text>
    <Text style={{ width: '100%', fontSize: 14, lineHeight: 21, color: colors.muted, textAlign: isRTL(state.language) ? 'right' : 'left' }}>{translateText('If a voice is missing, a grown-up can choose the speech engine and install Urdu or Korean voice data here. Return to the app and test the voice.', state.language)}</Text>
    <BigButton label={translateText('Open Android voice settings', state.language)} emoji="🗣️" color="#DDF4FF" onPress={() => {
      if (Platform.OS !== 'android') {
        Alert.alert(translateText('Speech setup', state.language), translateText('Open your device accessibility or speech settings to manage voices.', state.language));
        return;
      }
      void openTextToSpeechSettings().then(opened => {
        if (!opened) Alert.alert(translateText('Settings could not open', state.language), translateText('Open Android Settings, then search for Text-to-speech output and install the selected language voice.', state.language));
      });
    }} />
    <BigButton label={translateText('Test selected voice', state.language)} emoji="🔊" small color="#E8F7E8" onPress={() => {
      void testSpeechVoice(state.language).then(result => {
        const message = result === 'available'
          ? translateText('Speech started. If you need offline speech, check that this language voice is downloaded.', state.language)
          : result === 'unavailable'
            ? translateText('Speech could not start. Open voice settings and install this language voice, then try again.', state.language)
            : translateText('No clear result came back. Listen for the sample; if it is silent, install the language voice in settings.', state.language);
        Alert.alert(translateText('Voice test', state.language), message);
      });
    }} />
    <Text style={{ fontSize: 16, fontWeight: '900', color: colors.ink, alignSelf: 'flex-start' }}>Child profile</Text>
    <TextInput value={state.nickname} onChangeText={nickname => state.patch({ nickname })} maxLength={12} placeholder={translateText('Optional nickname', state.language)} accessibilityLabel={translateText('Optional child nickname', state.language)} style={{ width: '100%', backgroundColor: '#fff', padding: 16, borderRadius: 18, fontSize: 16, writingDirection: isRTL(state.language) ? 'rtl' : 'ltr', textAlign: isRTL(state.language) ? 'right' : 'left' }} />
    <AvatarPicker selectedAvatar={state.avatar} onSelect={avatar => state.patch({ avatar })} />
    <Text style={{ fontSize: 16, fontWeight: '900', color: colors.ink, alignSelf: 'flex-start', marginTop: 12 }}>Sound controls</Text>
    {audioOptions.map(([label, key, emoji]) => <Pressable key={key} accessibilityRole="switch" accessibilityLabel={translateText(label, state.language)} accessibilityState={{ checked: Boolean(state[key]) }} onPress={() => state.patch({ [key]: !state[key] })} style={{ width: '100%', padding: 18, borderRadius: 21, backgroundColor: '#fff', marginTop: 7, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><VisualAsset emoji={emoji} size={26} /><Text translate={false} style={{ fontSize: 17, fontWeight: '900', color: colors.ink }}>{translateText(label, state.language)}</Text></View><Text translate={false} style={{ fontSize: 16, fontWeight: '900', color: state[key] ? '#4A9B68' : '#788995' }}>{translateText(state[key] ? 'ON' : 'OFF', state.language)}</Text></Pressable>)}
    <Text style={{ fontSize: 11, color: '#687B89', textAlign: 'center' }}>Music and sound effects generated with Stable Audio 3.0 · Powered by Stability AI</Text>
    <BigButton label="Reset all progress" emoji="🗑️" color="#FFE0DE" onPress={() => Alert.alert(translateText('Reset this device?', state.language), translateText('This clears stars, stickers and activity progress. Your profile and Premium access will stay.', state.language), [{ text: translateText('Cancel', state.language), style: 'cancel' }, { text: translateText('Reset progress', state.language), style: 'destructive', onPress: state.reset }])} />
    <Text style={{ fontSize: 12, color: '#687B89', textAlign: 'center' }}>Resetting progress does not refund or remove a Google Play purchase.</Text>
  </ParentPage>;
}
