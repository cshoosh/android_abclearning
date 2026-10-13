import { useEffect, useRef } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { getAnimalSoundAsset } from '../services/animalSounds';

export function AnimalSoundPlayback({ animalName, enabled, maxDurationMs = 3500 }: { animalName: string; enabled: boolean; maxDurationMs?: number }) {
  const source = getAnimalSoundAsset(animalName) ?? null;
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);
  const hasStarted = useRef(false);
  const isActive = useRef(false);

  useEffect(() => {
    if (!enabled || source === null) {
      isActive.current = false;
      player.pause();
      return;
    }
    if (!status.isLoaded || hasStarted.current) return;

    // This player represents one tap. Guard against a status update restarting
    // the same animal sound from the beginning after it has already started.
    hasStarted.current = true;
    isActive.current = true;
    player.loop = false;
    player.volume = 0.75;
    player.play();
    const stopTimer = setTimeout(() => {
      if (isActive.current) player.pause();
    }, maxDurationMs);

    return () => {
      isActive.current = false;
      clearTimeout(stopTimer);
      // useAudioPlayer releases its native player on unmount. Do not call it
      // again here: pause() can reject against the already-released player.
    };
  }, [enabled, maxDurationMs, player, source, status.isLoaded]);

  return null;
}
