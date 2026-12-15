import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { usePathname } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { subscribeBackgroundMusicResume } from '../services/backgroundMusicEvents';

const defaultMusic = require('../assets/music/abc-friends-gentle-loop.mp3');
const countingMusic = require('../assets/music/count-feed-game-loop.mp3');
const gameMusic = require('../assets/music/abc-friends-gentle-game-loop.mp3');
const lionMusic = require('../assets/music/teach-lion-kalimba-adventure-loop.mp3');
const gameRoutes = new Set(['/sound-detective', '/sort-pattern', '/more-less-same', '/find-letter', '/matching', '/games', '/animal-homes', '/memory', '/celebrate', '/balloon-pop', '/first-letter', '/color-pop', '/shape-hunt', '/count-stars', '/find-animal', '/letter-bubbles']);

export function BackgroundMusic() {
  const pathname = usePathname();
  return pathname === '/lion-grove' ? null : <ThemePlayers pathname={pathname} />;
}

function ThemePlayers({ pathname }: { pathname: string }) {
  const hydrated = useAppStore(state => state.hydrated);
  const enabled = useAppStore(state => state.music);
  const defaultPlayer = useAudioPlayer(defaultMusic, { updateInterval: 1000 });
  const countingPlayer = useAudioPlayer(countingMusic, { updateInterval: 1000 });
  const gamePlayer = useAudioPlayer(gameMusic, { updateInterval: 1000 });
  const lionPlayer = useAudioPlayer(lionMusic, { updateInterval: 1000 });
  const defaultStatus = useAudioPlayerStatus(defaultPlayer);
  const countingStatus = useAudioPlayerStatus(countingPlayer);
  const gameStatus = useAudioPlayerStatus(gamePlayer);
  const lionStatus = useAudioPlayerStatus(lionPlayer);
  const [isForeground, setIsForeground] = useState(AppState.currentState === 'active');
  const lastMusicContext = useRef<string | null>(null);
  const musicContext = pathname === '/teach-lion' ? 'lion' : pathname === '/counting' ? 'counting' : gameRoutes.has(pathname) ? 'game' : 'default';

  useEffect(() => {
    defaultPlayer.loop = true;
    defaultPlayer.volume = 0.16;
    countingPlayer.loop = true;
    countingPlayer.volume = 0.16;
    gamePlayer.loop = true;
    gamePlayer.volume = 0.3;
    lionPlayer.loop = true;
    lionPlayer.volume = 0.4;
  }, [defaultPlayer, countingPlayer, gamePlayer, lionPlayer]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      setIsForeground(nextState === 'active');
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const selectedPlayer = musicContext === 'lion' ? lionPlayer : musicContext === 'counting' ? countingPlayer : musicContext === 'game' ? gamePlayer : defaultPlayer;
    const isLoaded = musicContext === 'lion' ? lionStatus.isLoaded : musicContext === 'counting' ? countingStatus.isLoaded : musicContext === 'game' ? gameStatus.isLoaded : defaultStatus.isLoaded;
    for (const player of [defaultPlayer, countingPlayer, gamePlayer, lionPlayer]) {
      if (player !== selectedPlayer) player.pause();
    }
    if (hydrated && enabled && isForeground && isLoaded) {
      // A player that has reached its end may remain paused at the end position
      // on some Android builds. Restart the selected theme when returning to a route.
      if (lastMusicContext.current !== musicContext) {
        lastMusicContext.current = musicContext;
        void selectedPlayer.seekTo(0).then(() => {
          const current = useAppStore.getState();
          if (current.music && current.hydrated && AppState.currentState === 'active') selectedPlayer.play();
        }).catch(() => undefined);
      } else {
        selectedPlayer.play();
      }
    } else {
      selectedPlayer.pause();
    }
  }, [enabled, hydrated, isForeground, musicContext, defaultPlayer, countingPlayer, gamePlayer, lionPlayer, defaultStatus.isLoaded, countingStatus.isLoaded, gameStatus.isLoaded, lionStatus.isLoaded]);

  useEffect(() => subscribeBackgroundMusicResume(() => {
    const state = useAppStore.getState();
    if (state.hydrated && state.music && AppState.currentState === 'active') {
      const selectedPlayer = musicContext === 'lion' ? lionPlayer : musicContext === 'counting' ? countingPlayer : musicContext === 'game' ? gamePlayer : defaultPlayer;
      selectedPlayer.play();
    }
  }), [countingPlayer, defaultPlayer, gamePlayer, lionPlayer, musicContext]);

  useEffect(() => {
    const selectedPlayer = musicContext === 'lion' ? lionPlayer : musicContext === 'counting' ? countingPlayer : musicContext === 'game' ? gamePlayer : defaultPlayer;
    const selectedStatus = musicContext === 'lion' ? lionStatus : musicContext === 'counting' ? countingStatus : musicContext === 'game' ? gameStatus : defaultStatus;
    if (!selectedStatus.didJustFinish || !hydrated || !enabled || !isForeground) return;
    void selectedPlayer.seekTo(0).then(() => {
      const current = useAppStore.getState();
      if (current.music && current.hydrated && AppState.currentState === 'active') selectedPlayer.play();
    }).catch(() => undefined);
  }, [countingPlayer, countingStatus.didJustFinish, defaultPlayer, defaultStatus.didJustFinish, enabled, gamePlayer, gameStatus.didJustFinish, hydrated, isForeground, lionPlayer, lionStatus.didJustFinish, musicContext]);

  return null;
}
