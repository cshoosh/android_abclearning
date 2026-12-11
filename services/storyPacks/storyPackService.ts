import { basicMetrics } from '../metrics';
import * as FileSystem from 'expo-file-system/legacy';

export type StoryId = 'star' | 'shell' | 'picnic';
export type StoryLocale = 'en' | 'ur' | 'ko' | 'ar';
export type StoryCopy = Record<StoryLocale, string>;

export type StoryPackContent = {
  version: number;
  stories: Array<{
    id: StoryId;
    character: string;
    title: StoryCopy;
    mission: StoryCopy;
    intro: StoryCopy;
    challenge: StoryCopy;
    cluePrompt?: StoryCopy;
    clueWord: string;
    endings: Array<{ id: 'share' | 'tree'; title: StoryCopy; text: StoryCopy }>;
  }>;
};

type StoryPackManifest = {
  version: number;
  content: string;
  stories: Record<StoryId, { media: { scene: string; routeOne?: string; routeTwo?: string; music: string } }>;
};

const PACK_BASE = process.env.EXPO_PUBLIC_STORY_PACK_BASE_URL ?? 'https://abc-friends-public.web.app/story-packs/v1';
const root = `${FileSystem.documentDirectory}story-packs/`;
const cachedManifestPath = `${root}manifest.json`;
const cachedContentPath = `${root}stories.json`;

async function ensureRoot() {
  await FileSystem.makeDirectoryAsync(root, { intermediates: true });
}

async function readJson<T>(path: string): Promise<T | null> {
  try {
    if (!(await FileSystem.getInfoAsync(path)).exists) return null;
    return JSON.parse(await FileSystem.readAsStringAsync(path)) as T;
  } catch {
    return null;
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url, { headers: { 'Cache-Control': 'no-cache' } });
    if (!response.ok) throw new Error('story_request_failed');
    return await response.json() as T;
  } catch (error) { basicMetrics.error('network'); throw error; }
}

export async function loadStoryContent(fallback: StoryPackContent): Promise<StoryPackContent> {
  await ensureRoot();
  const cached = await readJson<StoryPackContent>(cachedContentPath);
  const usableCached = cached && cached.version >= fallback.version ? cached : null;
  try {
    const manifest = await fetchJson<StoryPackManifest>(`${PACK_BASE}/manifest.json`);
    const remote = await fetchJson<StoryPackContent>(`${PACK_BASE}/${manifest.content}`);
    if (remote.version !== manifest.version || !Array.isArray(remote.stories)) throw new Error('Invalid story bundle');
    if (remote.version < fallback.version) return usableCached ?? fallback;
    await FileSystem.writeAsStringAsync(cachedContentPath, JSON.stringify(remote));
    await FileSystem.writeAsStringAsync(cachedManifestPath, JSON.stringify(manifest));
    return remote;
  } catch {
    return usableCached ?? fallback;
  }
}

export async function downloadStoryScene(storyId: StoryId, onProgress: (fraction: number) => void): Promise<string | null> {
  return downloadStoryMedia(storyId, 'scene', onProgress);
}

export async function downloadStoryMedia(storyId: StoryId, asset: 'scene' | 'routeOne' | 'routeTwo' | 'music', onProgress: (fraction: number) => void): Promise<string | null> {
  await ensureRoot();
  let manifest = await readJson<StoryPackManifest>(cachedManifestPath);
  try {
    manifest = await fetchJson<StoryPackManifest>(`${PACK_BASE}/manifest.json`);
    await FileSystem.writeAsStringAsync(cachedManifestPath, JSON.stringify(manifest));
  } catch {
    if (!manifest) return null;
  }
  const filePath = manifest?.stories[storyId]?.media[asset];
  if (!filePath) return null;
  const targetDir = `${root}v${manifest.version}/${storyId}/`;
  const targetPath = `${targetDir}${asset}.${asset === 'music' ? 'mp3' : 'jpg'}`;
  await FileSystem.makeDirectoryAsync(targetDir, { intermediates: true });
  if ((await FileSystem.getInfoAsync(targetPath)).exists) {
    onProgress(1);
    return targetPath;
  }
  const download = FileSystem.createDownloadResumable(`${PACK_BASE}/${filePath}`, targetPath, {}, progress => {
    if (progress.totalBytesExpectedToWrite > 0) {
      onProgress(progress.totalBytesWritten / progress.totalBytesExpectedToWrite);
    }
  });
  const result = await download.downloadAsync();
  if (!result?.uri) throw new Error('Story scene download failed');
  onProgress(1);
  return result.uri;
}
