import { useEffect } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

export function AnimalBandVoice({
  animalName,
  source,
  trigger,
  volume = 0.68,
  onReady,
}: {
  animalName: string;
  source: number;
  trigger: number;
  volume?: number;
  onReady: (animalName: string) => void;
}) {
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (status.isLoaded) onReady(animalName);
  }, [animalName, onReady, status.isLoaded]);

  useEffect(() => {
    player.volume = volume;
  }, [player, volume]);

  useEffect(() => {
    if (!status.isLoaded || trigger === 0) return;
    void player.seekTo(0).then(() => player.play()).catch(() => undefined);
  }, [player, status.isLoaded, trigger]);

  return null;
}
