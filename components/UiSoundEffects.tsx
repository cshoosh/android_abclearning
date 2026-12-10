import { useEffect, useRef } from 'react';
import { useAudioPlayer } from 'expo-audio';
import { usePathname } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { subscribeUiSounds } from '../services/uiSoundEvents';

const popSound = require('../assets/sounds/ui-pop.mp3');
const successSound = require('../assets/sounds/ui-success.mp3');
const bubblePopSound = require('../assets/sounds/bubble-pop.wav');
const balloonPopSound = require('../assets/sounds/balloon-pop.wav');
const feedSound = require('../assets/sounds/feed-eat.mp3');
const feedMissSound = require('../assets/sounds/feed-miss.mp3');

export function UiSoundEffects() {
  const pathname = usePathname();
  const onboarded = useAppStore(state => state.onboarded);
  const selectingFriend = !onboarded && (pathname === '/' || pathname === '/play');
  const popPlayer = useAudioPlayer(popSound);
  const successPlayer = useAudioPlayer(successSound);
  const bubblePopPlayer = useAudioPlayer(bubblePopSound);
  const balloonPopPlayer = useAudioPlayer(balloonPopSound);
  const feedPlayer = useAudioPlayer(feedSound);
  const feedMissPlayer = useAudioPlayer(feedMissSound);
  const enabled = useAppStore(state => state.hydrated && state.effects) && !selectingFriend;
  const stars = useAppStore(state => state.stars);
  const hydrated = useAppStore(state => state.hydrated);
  const previousStars = useRef<number | null>(null);

  useEffect(() => {
    popPlayer.loop = false;
    successPlayer.loop = false;
    bubblePopPlayer.loop = false;
    balloonPopPlayer.loop = false;
    feedPlayer.loop = false;
    feedMissPlayer.loop = false;
  }, [popPlayer, successPlayer, bubblePopPlayer, balloonPopPlayer, feedPlayer, feedMissPlayer]);

  useEffect(() => subscribeUiSounds(sound => {
    const state = useAppStore.getState();
    if (!state.hydrated || !state.effects || selectingFriend) return;
    const player = sound === 'pop'
      ? popPlayer
      : sound === 'success'
        ? successPlayer
        : sound === 'bubble-pop'
          ? bubblePopPlayer
          : sound === 'balloon-pop' ? balloonPopPlayer : sound === 'feed' ? feedPlayer : feedMissPlayer;
    player.volume = sound === 'pop' ? 0.28 : sound === 'success' ? 0.38 : sound === 'feed' || sound === 'feed-miss' ? 0.3 : 0.55;
    void player.seekTo(0).catch(() => undefined);
    const current = useAppStore.getState();
    if (current.hydrated && current.effects) player.play();
  }), [popPlayer, successPlayer, bubblePopPlayer, balloonPopPlayer, feedPlayer, feedMissPlayer, selectingFriend]);

  useEffect(() => {
    if (!hydrated) return;
    if (previousStars.current === null) {
      previousStars.current = stars;
      return;
    }
    if (stars > previousStars.current) {
      previousStars.current = stars;
      const state = useAppStore.getState();
      if (state.effects && !selectingFriend) {
        successPlayer.volume = 0.38;
        void successPlayer.seekTo(0).catch(() => undefined);
        successPlayer.play();
      }
    } else {
      previousStars.current = stars;
    }
  }, [hydrated, stars, successPlayer, selectingFriend]);

  useEffect(() => {
    if (!enabled) {
      popPlayer.pause();
      successPlayer.pause();
      bubblePopPlayer.pause();
      balloonPopPlayer.pause();
      feedPlayer.pause();
      feedMissPlayer.pause();
    }
  }, [enabled, popPlayer, successPlayer, bubblePopPlayer, balloonPopPlayer, feedPlayer, feedMissPlayer]);

  return null;
}
