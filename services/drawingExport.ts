import { Platform, type View } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import { translateText, type AppLanguage } from '../localization';
import type { RefObject } from 'react';
import * as sharing from 'expo-sharing';
import { Asset, requestPermissionsAsync } from 'expo-media-library';

export async function captureDrawing(view: RefObject<View | null>, size: { width: number; height: number }): Promise<string> {
  if (!view.current || size.width <= 0 || size.height <= 0) throw new Error('Drawing is not ready');
  return captureRef(view, {
    format: 'png', quality: 1, result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile',
    width: 1080, height: Math.round(1080 * size.height / size.width),
  });
}

export async function shareDrawing(uri: string, language: AppLanguage): Promise<void> {
  if (!await sharing.isAvailableAsync()) throw new Error('Sharing unavailable');
  await sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: translateText('Share Drawing', language) });
}

export async function saveDrawing(uri: string): Promise<void> {
  if (Platform.OS === 'ios' || Number(Platform.Version) < 29) {
    const permission = await requestPermissionsAsync(true, ['photo']);
    if (!permission.granted) throw new Error('Photo save permission denied');
  }
  await Asset.create(uri);
}

export function releaseDrawing(uri: string) { releaseCapture(uri); }
