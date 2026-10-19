import type { Letter } from '../data/content';

export type FindLetterRound = { target: Letter; options: Letter[] };

export function createFindLetterRound(
  letters: readonly Letter[],
  previousTarget?: string,
  random: () => number = Math.random,
): FindLetterRound {
  const targets = letters.filter(letter => letter.upper !== previousTarget);
  const targetPool = targets.length ? targets : letters;
  const target = targetPool[Math.min(targetPool.length - 1, Math.floor(random() * targetPool.length))];
  const pool = letters.filter(letter => letter.upper !== target.upper);
  const options = [target];

  while (options.length < Math.min(4, letters.length) && pool.length) {
    const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
    options.push(pool.splice(index, 1)[0]);
  }

  for (let index = options.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.min(index, Math.floor(random() * (index + 1)));
    [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
  }

  return { target, options };
}
