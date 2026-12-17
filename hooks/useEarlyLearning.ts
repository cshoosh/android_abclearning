import { useEffect, useRef, useState } from "react";
import {
  createThreePlateRound,
  createEqualPlateRound,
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

export function useSoundDetective(language: AppLanguage, fullContent = true) {
  const session = useLearningSession("sound-detective", (index) =>
    createSoundRound(language, index, Math.random, fullContent),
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

export function useSorting(fullContent = true) {
  const session = useLearningSession("sort-pattern", index => createSortRound(index, Math.random, fullContent));
  const [pieceIndex, setPieceIndex] = useState(0);
  const pieceRef = useRef(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [placing, setPlacing] = useState<string | null>(null);
  // The ref also prevents rapid taps sorting the next piece before it is shown.
  const handling = useRef(false);
  const prompt =
    session.round.dimension === "color"
      ? "Match the color. Tap the basket with the same color."
      : "Match the shape. Tap the basket with the same shape.";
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
    setPlacing(id);
  }
  useEffect(() => {
    if (!placing) return;
    const timer = setTimeout(() => {
      const next = pieceRef.current + 1;
      if (next === session.round.pieces.length) session.complete("Everything is in its place!");
      else { pieceRef.current = next; setPieceIndex(next); }
      setPlacing(null);
      handling.current = false;
    }, 650);
    return () => clearTimeout(timer);
  }, [placing, session]);
  function next() {
    if (!session.answered) return;
    session.next();
    pieceRef.current = 0;
    setPieceIndex(0);
    setCounts({});
    setPlacing(null);
    handling.current = false;
  }
  const sortedCount = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const sortedPieces = session.round.pieces.slice(0, sortedCount);
  return { ...session, prompt, pieceIndex, counts, sortedPieces, placing, choose, next };
}

export function usePatterns(fullContent = true) {
  const session = useLearningSession("sort-pattern", index => createPatternRound(index, Math.random, fullContent));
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

export function useQuantities(fullContent = false) {
  const session = useLearningSession<ReturnType<typeof createQuantityRound>>("more-less-same", (index, previous) => createQuantityRound(index, Math.random, fullContent, previous?.friends));
  const name = session.round.friends[0].name;
  const prompt = `Look at ${name}’s food. More, less or the same?`;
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

export function useThreePlates() {
  const session = useLearningSession<ReturnType<typeof createThreePlateRound>>('more-less-same', (index, previous) => createThreePlateRound(index, Math.random, previous?.friends));
  const prompt = session.round.most ? 'Who has the most food?' : 'Who has the fewest pieces of food?';
  useLearningPrompt(prompt, !session.answered);
  function choose(index: number) {
    if (session.answered) return;
    if (index === session.round.answerIndex) session.complete('You found it!');
    else session.retry();
  }
  return { ...session, prompt, choose };
}
export function useEqualPlates() {
  const session = useLearningSession<ReturnType<typeof createEqualPlateRound>>('more-less-same', (index, previous) => createEqualPlateRound(index, Math.random, previous?.friends));
  const [added, setAdded] = useState(0);
  const addedRef = useRef(0);
  const friend = session.round.friends[session.round.smallerIndex];
  const name = friend.name;
  const prompt = `Give ${name} more food. Make both plates the same.`;
  useLearningPrompt(prompt, !session.answered);
  const counts = session.round.counts.map((count, index) => index === session.round.smallerIndex ? count + added : count);
  function add() {
    const needed = session.round.target - session.round.counts[session.round.smallerIndex];
    if (session.answered || addedRef.current >= needed) return;
    addedRef.current += 1;
    setAdded(addedRef.current);
    playUiSound('pop');
    if (addedRef.current === needed) session.complete('Both plates are the same!');
  }
  function next() {
    if (!session.answered) return;
    session.next(); addedRef.current = 0; setAdded(0);
  }
  return { ...session, prompt, counts, friend, add, next };
}
