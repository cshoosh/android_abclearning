import { contentPool, FREE_LETTER_COUNT } from '../domain/contentAccess';
import { useEffect, useMemo, useRef, useState } from "react";
import {
  getLearningLetters,
  getSpokenLetterName,
} from "../data/learningLetters";
import { useAppStore } from "../store/useAppStore";
import { translateText } from "../localization";
import { speak } from "../services/audio";
import { useWrongAnswerFeedback } from "./useWrongAnswerFeedback";
import { playUiSound } from "../services/uiSoundEvents";
import { createFindLetterRound } from "../domain/findLetter";

export function useLetterHunt(fullContent?: boolean) {
  const [round, setRound] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const locked = useRef(false);
  const state = useAppStore();
  const { message, showWrongAnswer } = useWrongAnswerFeedback(
    state.voice,
    state.language,
  );
  const alphabet = getLearningLetters(state.language);
  const expanded = state.premium && (fullContent ?? true);
  const available = useMemo(
    () => contentPool(alphabet, expanded, FREE_LETTER_COUNT),
    [alphabet, expanded],
  );
  const [findRound, setFindRound] = useState(() =>
    createFindLetterRound(available),
  );
  const roundIsValid =
    available.some((letter) => letter.upper === findRound.target.upper) &&
    findRound.options.every((option) =>
      available.some((letter) => letter.upper === option.upper),
    );
  const target = roundIsValid ? findRound.target : available[0];
  const prompt = translateText(
    `Can you find the letter ${target.upper}?`,
    state.language,
  );
  const options = roundIsValid
    ? findRound.options
    : available.slice(0, Math.min(4, available.length));

  useEffect(() => {
    if (!roundIsValid) setFindRound(createFindLetterRound(available));
  }, [available, roundIsValid]);

  useEffect(() => {
    if (!state.hydrated) return;
    speak(prompt, state.voice, state.language);
  }, [prompt, state.hydrated, state.voice, state.language]);

  function answer(option: typeof target) {
    if (locked.current) return;
    playUiSound("pop");
    const isCorrect = option.upper === target.upper;
    const spokenLetter = getSpokenLetterName(option, state.language);
    speak(
      translateText(
        isCorrect
          ? `${spokenLetter}! You found it!`
          : `${spokenLetter}. Try another letter!`,
        state.language,
      ),
      state.voice,
      state.language,
    );
    if (isCorrect) {
      locked.current = true;
      state.reward("find-letter", option.upper);
      setCelebrating(true);
    } else showWrongAnswer(false);
  }
  function advance() {
    if (!locked.current) return;
    locked.current = false;
    setFindRound(createFindLetterRound(available, target.upper));
    setRound(round + 1);
    setCelebrating(false);
  }
  return {
    state,
    alphabet,
    target,
    options,
    prompt,
    round,
    celebrating,
    message,
    answer,
    advance,
  };
}
