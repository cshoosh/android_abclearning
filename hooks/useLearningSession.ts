import { useEffect, useRef, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { speak } from "../services/audio";
import { translateText } from "../localization";
import { playUiSound } from "../services/uiSoundEvents";
import { useWrongAnswerFeedback } from "./useWrongAnswerFeedback";

export type LearningActivityId =
  "sound-detective" | "sort-pattern" | "more-less-same";
export const LEARNING_SESSION_ROUNDS = 3;

/** One reward for a completed three-round session, even on rapid repeat taps. */
export function useLearningSession<T>(
  activityId: LearningActivityId,
  createRound: (index: number, previous?: T) => T,
) {
  const { language, voice, reward } = useAppStore();
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [round, setRound] = useState(() => createRound(0));
  const [answered, setAnswered] = useState(false);
  const locked = useRef(false);
  const feedback = useWrongAnswerFeedback(voice, language);
  const finished = answered && index === LEARNING_SESSION_ROUNDS - 1;

  function complete(message: string) {
    if (locked.current) return;
    locked.current = true;
    setAnswered(true);
    playUiSound("success");
    speak(translateText(message, language), voice, language, "encouraging");
    if (index === LEARNING_SESSION_ROUNDS - 1) reward(activityId);
  }
  function next() {
    if (!locked.current) return;
    locked.current = false;
    const nextIndex = finished ? 0 : index + 1;
    const nextCycle = finished ? cycle + 1 : cycle;
    setIndex(nextIndex);
    setCycle(nextCycle);
    setRound(createRound(nextCycle * LEARNING_SESSION_ROUNDS + nextIndex, round));
    setAnswered(false);
  }
  return {
    index,
    round,
    answered,
    finished,
    language,
    voice,
    message: feedback.message,
    retry: () => {
      if (!locked.current) feedback.showWrongAnswer();
    },
    complete,
    next,
  };
}

export function useLearningPrompt(prompt: string, enabled: boolean) {
  const { hydrated, voice, language } = useAppStore();
  useEffect(() => {
    if (hydrated && enabled)
      void speak(translateText(prompt, language), voice, language);
  }, [prompt, enabled, hydrated, voice, language]);
}
