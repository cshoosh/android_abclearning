import { ContentPack } from '../features/activities/ContentPack';
import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { BounceIn } from 'react-native-reanimated';
import { Text } from '../components/AppText';
import { BigButton, Header, Screen } from '../components/ui';
import { AnimalSoundPlayback } from '../components/AnimalSoundPlayback';
import { AnimalHomesPlayArea } from '../features/animal-homes/AnimalHomesPlayArea';
import { useAnimalHomes } from '../hooks/useAnimalHomes';
import { useAppStore } from '../store/useAppStore';
import { speak } from '../services/audio';
import { hasAnimalSound } from '../services/animalSounds';
import { translateText } from '../localization';
import { colors, space } from '../theme/tokens';

function AnimalHomes({ fullContent }: { fullContent: boolean }) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const state = useAppStore();
  const game = useAnimalHomes(fullContent);
  const { round, answered, finished, hint } = game;
  const [soundRequest, setSoundRequest] = useState<{ animalName: string; key: number } | null>(null);
  const soundKey = useRef(0);
  const roundKey = `${game.index}-${round.animal}`;
  const [completedJourney, setCompletedJourney] = useState<string | null>(null);
  const completeJourney = useCallback(() => setCompletedJourney(roundKey), [roundKey]);
  const settled = answered && completedJourney === roundKey;
  const narration = answered ? `Hooray! ${round.animal} is home!` : hint > 0 ? 'Look! A little clue. Try this home.' : game.prompt;

  return (
    <>
      <Text accessibilityLiveRegion="polite" style={styles.prompt}>{narration}</Text>
      <AnimalHomesPlayArea
        key={roundKey}
        round={round}
        index={game.index}
        total={game.total}
        answered={answered}
        hint={hint}
        landscape={landscape}
        language={state.language}
        onChoose={game.chooseHome}
        onArrivalComplete={completeJourney}
        onHear={() => {
          speak(translateText(narration, state.language), state.voice, state.language);
          if (hasAnimalSound(round.animal)) setSoundRequest({ animalName: round.animal, key: soundKey.current++ });
        }}
      />
      {settled && !finished && <Animated.View entering={BounceIn.duration(240)}><BigButton label="Next friend" emoji="➡️" attention onPress={game.continuePlay} /></Animated.View>}
      {finished && settled && <Animated.View entering={BounceIn.duration(280)} style={styles.finish}>
        <Text style={styles.success}>All friends found a home!</Text>
        <BigButton label="Play again" emoji="🔁" attention onPress={game.startAgain} />
      </Animated.View>}
      {soundRequest && <AnimalSoundPlayback key={soundRequest.key} animalName={soundRequest.animalName} enabled={state.effects} />}
    </>
  );
}

const styles = StyleSheet.create({
  prompt: { fontSize: 22, fontWeight: '900', color: colors.navy, textAlign: 'center' },
  finish: { alignItems: 'center', gap: space.sm },
  success: { fontSize: 23, fontWeight: '900', color: colors.ink, textAlign: 'center' },
});

export default function ActivityRoute() {
  return <Screen><Header title="Animal Homes" /><ContentPack family="animals">{fullContent => <AnimalHomes fullContent={fullContent} />}</ContentPack></Screen>;
}
