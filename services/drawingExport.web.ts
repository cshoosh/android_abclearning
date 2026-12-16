import { type View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import type { RefObject } from 'react';
import { translateText, type AppLanguage } from '../localization';

export async function captureDrawing(view: RefObject<View | null>, size: { width: number; height: number }): Promise<string> {
  if (!view.current || size.width <= 0 || size.height <= 0) throw new Error('Drawing is not ready');
  return captureRef(view, { format: 'png', result: 'data-uri', width: 1080, height: Math.round(1080 * size.height / size.width) });
}

export async function saveDrawing(uri: string): Promise<void> {
  const link = document.createElement('a');
  link.href = uri;
  link.download = 'abc-friends-drawing.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function shareDrawing(uri: string, language: AppLanguage): Promise<void> {
  const blob = await (await fetch(uri)).blob();
  const file = new File([blob], 'abc-friends-drawing.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: translateText('Share Drawing', language) }); }
    catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) throw error; }
  } else await saveDrawing(uri);
}

export function releaseDrawing(_uri: string) { /* Data URLs are reclaimed with the preview. */ }
