import { shuffled } from '../data/playActivities';
import { animals } from '../data/content';
import { contentPool, FREE_ANIMAL_COUNT } from './contentAccess';
export type MemoryCard = { id: string; pair: string; name: string; emoji: string };

export function createMemoryDeck(round: number, fullContent: boolean): MemoryCard[] {
  const pairCount = fullContent ? (round % 2 === 0 ? 3 : 4) : 2;
  const pool = contentPool(animals, fullContent, FREE_ANIMAL_COUNT);
  const chosen = Array.from({ length: pairCount }, (_, index) => pool[(round * 3 + index) % pool.length]);
  return shuffled(chosen.flatMap((animal, index) => [0, 1].map(copy => ({
    id: `${round}-${index}-${copy}`, pair: `${round}-${index}`, name: animal.name, emoji: animal.emoji,
  }))));
}
