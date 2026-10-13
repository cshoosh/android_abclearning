import { Pressable, View } from 'react-native';
import { AnimalIllustration } from './AnimalIllustration';
import { avatarOptions } from '../data/content';
import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';

export function AvatarPicker({ selectedAvatar, onSelect }: { selectedAvatar: string; onSelect: (emoji: string) => void }) {
  const language = useAppStore(state => state.language);

  return <View style={{ flexDirection: 'row', gap: 9, flexWrap: 'wrap', justifyContent: 'center' }}>
    {avatarOptions.map(avatar => {
      const selected = avatar.emoji === selectedAvatar;
      return <Pressable
        key={avatar.name}
        accessibilityRole="button"
        accessibilityLabel={`${translateText(avatar.name, language)} ${translateText('Choose buddy', language)}`}
        accessibilityState={{ selected }}
        onPress={() => onSelect(avatar.emoji)}
        style={{ width: 58, height: 58, borderRadius: 18, backgroundColor: selected ? '#FFE7A3' : '#fff', alignItems: 'center', justifyContent: 'center' }}
      >
        <AnimalIllustration name={avatar.name} emoji={avatar.emoji} size={40} />
      </Pressable>;
    })}
  </View>;
}
