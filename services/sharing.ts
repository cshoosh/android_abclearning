import { Share } from 'react-native';
import { translateText, type AppLanguage } from '../localization';

export const googlePlayStoreUrl = 'https://play.google.com/store/apps/details?id=com.abckids.learning';

export function shareInvite(language: AppLanguage) {
  return Share.share({
    title: 'ABC Friends',
    message: translateText(`Try ABC Friends, a playful app for learning letters and animals! Find it on Google Play: ${googlePlayStoreUrl}`, language),
  }, { dialogTitle: translateText('Invite a friend to ABC Friends', language) });
}

export function shareCelebration(stars: number, language: AppLanguage) {
  return Share.share({
    title: translateText('ABC Friends celebration', language),
    message: translateText(`We earned ${stars} stars in ABC Friends! 🎉 Come celebrate and learn with us: ${googlePlayStoreUrl}`, language),
  }, { dialogTitle: translateText('Celebrate with friends', language) });
}
