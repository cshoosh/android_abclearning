import { useEffect, useRef, useState } from "react";
import {
  createMiniGameRound,
  miniGames,
  type MiniGameId,
  type MiniGameOption,
} from "../domain/miniGames";
import { useAppStore } from "../store/useAppStore";
import { useWrongAnswerFeedback } from "./useWrongAnswerFeedback";
import { speak } from "../services/audio";
import { translateText } from "../localization";
import { playUiSound } from "../services/uiSoundEvents";
import {
  getLearningLetters,
  getSpokenLetterName,
} from "../data/learningLetters";

const letterChoiceGames = new Set([
  "balloon-pop",
  "first-letter",
  "letter-bubbles",
]);
const miniGameIntros: Record<MiniGameId, string> = {
  "balloon-pop": "Let’s pop a balloon! Listen for the letter and find it.",
  "animal-match":
    "Let’s match animals to their starting letters! Listen and choose.",
  "first-letter": "Let’s find the first letter in the word!",
  "color-pop": "Let’s play with colors! Listen and find the right color.",
  "shape-hunt": "Let’s hunt for shapes! Listen and find the right shape.",
  "count-stars":
    "Let’s count the stars together! Listen and choose the number.",
  "animal-puzzle": "Listen and find the animal friend!",
  "letter-bubbles":
    "Let’s pop letter bubbles! Listen and find the matching letter.",
};

export function usePracticeGame(gameId: MiniGameId, fullContent?: boolean) {
  const state = useAppStore();
  const expanded = state.premium && (fullContent ?? true);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  const [round, setRound] = useState(() =>
    createMiniGameRound(gameId, undefined, Math.random, state.language, expanded),
  );
  const [done, setDone] = useState(false);
  const [poppingOptionId, setPoppingOptionId] = useState<string | null>(null);
  const [popping, setPopping] = useState(false);
  const locked = useRef(false);
  const rewarded = useRef(false);
  const game = miniGames.find((item) => item.id === gameId)!;
  const { message, showWrongAnswer } = useWrongAnswerFeedback(
    state.voice,
    state.language,
  );

  useEffect(() => {
    if (!state.hydrated) return;
    speak(
      translateText(miniGameIntros[game.id], state.language),
      state.voice,
      state.language,
    );
  }, [game.id, state.hydrated, state.language, state.voice]);

  function finishAnswer(announce = true) {
    if (!active.current || rewarded.current) return;
    rewarded.current = true;
    state.reward(game.title, round.targetId);
    setDone(true);
    if (announce) speak("Hooray! You did it!", state.voice, state.language);
  }

  function answer(option: MiniGameOption) {
    if (locked.current) return;
    const hasDedicatedPopSound =
      game.id === "balloon-pop" || game.id === "letter-bubbles";
    if (!hasDedicatedPopSound || option.id !== round.answerId)
      playUiSound("pop");
    const isCorrect = option.id === round.answerId;
    const isLetterOption = letterChoiceGames.has(game.id);
    const selectedLetter = isLetterOption
      ? getLearningLetters(state.language).find(
          (item) => item.upper === option.label || item.lower === option.label,
        )
      : undefined;
    if (selectedLetter) {
      const spokenLetter = getSpokenLetterName(selectedLetter, state.language);
      const letterFeedback = translateText(
        isCorrect
          ? `${spokenLetter}! You found it!`
          : `${spokenLetter}. Try another letter!`,
        state.language,
      );
      speak(letterFeedback, state.voice, state.language);
    }
    if (isCorrect) {
      locked.current = true;
      if (game.id === "balloon-pop" || game.id === "letter-bubbles") {
        playUiSound(game.id === "balloon-pop" ? "balloon-pop" : "bubble-pop");
        setPoppingOptionId(option.id);
        setPopping(true);
      } else {
        finishAnswer(!isLetterOption);
      }
    } else {
      showWrongAnswer(!isLetterOption);
    }
  }

  function advance() {
    if (!rewarded.current) return;
    locked.current = false;
    rewarded.current = false;
    setPoppingOptionId(null);
    setRound(
      createMiniGameRound(game.id, round.targetId, Math.random, state.language, expanded),
    );
    setDone(false);
  }

  function finishAnimation(cancelled: boolean) {
    if (!cancelled) {
      finishAnswer(false);
      setPopping(false);
    }
  }
  return {
    game,
    round,
    done,
    popping,
    poppingOptionId,
    message,
    answer,
    advance,
    finishAnimation,
  };
}
