import { Platform } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';

export async function openTextToSpeechSettings(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.TTS_SETTINGS);
    return true;
  } catch {
    return false;
  }
}
