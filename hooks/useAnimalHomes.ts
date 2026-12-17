import { useEffect, useRef, useState } from 'react';
import { createAnimalHomeRounds } from '../data/playActivities';
import { translateText } from '../localization';
import { speak } from '../services/audio';
import { activityAnalytics } from '../services/analytics';
import { useAppStore } from '../store/useAppStore';

export function useAnimalHomes(fullContent = true) {
  const state = useAppStore();
  const [rounds, setRounds] = useState(() => createAnimalHomeRounds(undefined, fullContent));
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [hint, setHint] = useState(0);
  const answerLocked = useRef(false);
  const round = rounds[index];
  const finished = answered && index === rounds.length - 1;
  const prompt = `Help ${round.animal} find a home!`;

  useEffect(() => {
    speak(translateText(prompt, state.language), state.voice, state.language);
  }, [prompt, state.language, state.voice]);

  function chooseHome(homeId: string) {
    if (answerLocked.current) return;
    if (homeId !== round.home) {
      setHint(value => value + 1);
      activityAnalytics.action('retry');
      speak(translateText('Look! A little clue. Try this home.', state.language), state.voice, state.language);
      return;
    }
    answerLocked.current = true;
    setAnswered(true);
    setHint(0);
    speak(translateText(`Hooray! ${round.animal} is home!`, state.language), state.voice, state.language);
    if (index === rounds.length - 1) state.reward('animal-homes', round.animal);
  }

  function continuePlay() {
    if (!answerLocked.current || finished) return;
    answerLocked.current = false;
    setIndex(value => value + 1);
    setAnswered(false);
    setHint(0);
  }

  function startAgain() {
    answerLocked.current = false;
    setRounds(createAnimalHomeRounds(round.animal, fullContent));
    setIndex(0);
    setAnswered(false);
    setHint(0);
  }

  return { round, index, total: rounds.length, answered, finished, hint, prompt, chooseHome, continuePlay, startAgain };
}
