import { useEffect, useRef, useState } from "react";
import {
  plateCountMessage,
  createPatternRound,
  createQuantityRound,
  createSortRound,
  createSoundRound,
  correctSortBin,
  tokenId,
  type QuantityRelation,
} from "../domain/earlyLearning";
import { translateText, type AppLanguage } from "../localization";
import { speak } from "../services/audio";
import { playUiSound } from "../services/uiSoundEvents";
import { useLearningPrompt, useLearningSession } from "./useLearningSession";

export function useSoundDetective(language: AppLanguage) {
  const session = useLearningSession("sound-detective", (index) =>
    createSoundRound(language, index),
  );
  const prompt = `Listen to ${session.round.cue.label}. Find the same starting sound.`;
  useLearningPrompt(prompt, !session.answered);
  function choose(id: string) {
    if (session.answered) return;
    if (id === session.round.answerId) {
      const word = session.round.options.find((word) => word.id === id)!;
      session.complete(`${word.label} matches! Listen to the beginning again.`);
    } else session.retry();
  }
  function listen(label: string) {
    void speak(translateText(label, language), true, language);
  }
  return { ...session, prompt, choose, listen };
}

export function useSorting() {
  const session = useLearningSession("sort-pattern", createSortRound);
  const [pieceIndex, setPieceIndex] = useState(0);
  const pieceRef = useRef(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  // The ref also prevents rapid taps sorting the next piece before it is shown.
  const handling = useRef(false);
  const prompt =
    session.round.dimension === "color"
      ? "Sort by color. Tap the basket for this piece."
      : "Sort by shape. Tap the basket for this piece.";
  useLearningPrompt(prompt, !session.answered);
  function choose(id: string) {
    if (session.answered || handling.current) return;
    if (id !== correctSortBin(session.round, pieceRef.current)) {
      session.retry();
      return;
    }
    handling.current = true;
    playUiSound("pop");
    setCounts((counts) => ({ ...counts, [id]: (counts[id] ?? 0) + 1 }));
    const next = pieceRef.current + 1;
    if (next === session.round.pieces.length)
      session.complete("Everything is in its place!");
    else {
      pieceRef.current = next;
      setPieceIndex(next);
    }
  }
  // Allow another deliberate tap once the new piece has rendered.
  useEffect(() => {
    handling.current = false;
  }, [pieceIndex, session.round]);
  function next() {
    if (!session.answered) return;
    session.next();
    pieceRef.current = 0;
    setPieceIndex(0);
    setCounts({});
    handling.current = false;
  }
  return { ...session, prompt, pieceIndex, counts, choose, next };
}

export function usePatterns() {
  const session = useLearningSession("sort-pattern", createPatternRound);
  const prompt = "What comes next in the pattern?";
  useLearningPrompt(prompt, !session.answered);
  function choose(id: string) {
    if (session.answered) return;
    if (
      session.round.options.some((option) => tokenId(option) === id) &&
      id === session.round.answerId
    )
      session.complete("You found the pattern!");
    else session.retry();
  }
  return { ...session, prompt, choose };
}

export function useQuantities() {
  const session = useLearningSession("more-less-same", createQuantityRound);
  const prompt = "Look at Lion’s plate. Compared with Rabbit, Lion has…";
  useLearningPrompt(prompt, !session.answered);
  function choose(answer: QuantityRelation) {
    if (session.answered) return;
    if (answer === session.round.answerId)
      session.complete("You compared the plates!");
    else session.retry();
  }
  function countPlate(name: string, count: number) {
    void speak(
      translateText(plateCountMessage(name, count), session.language),
      true,
      session.language,
    );
  }
  return { ...session, prompt, choose, countPlate };
}
