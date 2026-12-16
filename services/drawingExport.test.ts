import { Platform } from 'react-native';
import { captureDrawing, releaseDrawing, saveDrawing, shareDrawing } from './drawingExport';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import { translateText } from '../localization';
import * as sharing from 'expo-sharing';
import * as media from 'expo-media-library';

jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn().mockResolvedValue('file:///drawing.png'), releaseCapture: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn().mockResolvedValue(true), shareAsync: jest.fn().mockResolvedValue(undefined) }));
jest.mock('expo-media-library', () => ({ Asset: { create: jest.fn().mockResolvedValue({ id: 'drawing' }) }, requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }) }));
const os = Platform.OS;
const version = Platform.Version;
beforeEach(() => { jest.clearAllMocks(); Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true }); Object.defineProperty(Platform, 'Version', { value: 36, configurable: true }); });
afterAll(() => { Object.defineProperty(Platform, 'OS', { value: os, configurable: true }); Object.defineProperty(Platform, 'Version', { value: version, configurable: true }); });

test('captures only the supplied preview at 1080px, keeping its aspect ratio', async () => {
  const ref = { current: {} as import('react-native').View };
  await captureDrawing(ref, { width: 280, height: 350 });
  expect(captureRef).toHaveBeenCalledWith(ref, expect.objectContaining({ format: 'png', width: 1080, height: 1350, result: 'tmpfile' }));
  await expect(captureDrawing({ current: null }, { width: 0, height: 0 })).rejects.toThrow();
});

test.each(['en', 'ur', 'ko', 'ar'] as const)('uses a PNG attachment and localized native title in %s', async language => {
  await shareDrawing('file:///drawing.png', language);
  expect(sharing.shareAsync).toHaveBeenCalledWith('file:///drawing.png', { mimeType: 'image/png', UTI: 'public.png', dialogTitle: translateText('Share Drawing', language) });
});

test('reports unavailable sharing without opening another app', async () => {
  jest.mocked(sharing.isAvailableAsync).mockResolvedValueOnce(false);
  await expect(shareDrawing('file:///drawing.png', 'en')).rejects.toThrow();
  expect(sharing.shareAsync).not.toHaveBeenCalled();
});

test('saves on current Android without asking to read existing photos', async () => {
  await saveDrawing('file:///drawing.png');
  expect(media.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(media.Asset.create).toHaveBeenCalledWith('file:///drawing.png');
});

test('iOS requests add-only access and respects denial', async () => {
  Object.defineProperty(Platform, 'OS', { value: 'ios' });
  jest.mocked(media.requestPermissionsAsync).mockResolvedValueOnce({ granted: false } as media.PermissionResponse);
  await expect(saveDrawing('file:///drawing.png')).rejects.toThrow();
  expect(media.requestPermissionsAsync).toHaveBeenCalledWith(true, ['photo']);
  expect(media.Asset.create).not.toHaveBeenCalled();
});

test('releases temporary artwork after the preview closes', () => {
  releaseDrawing('file:///drawing.png');
  expect(releaseCapture).toHaveBeenCalledWith('file:///drawing.png');
});
