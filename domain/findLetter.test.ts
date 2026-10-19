import { alphabet } from '../data/content';
import { getLearningLetters } from '../data/learningLetters';
import { createFindLetterRound } from './findLetter';

describe('Find the Letter rounds', () => {
  it('varies both the target letter and the correct answer position', () => {
    const first = createFindLetterRound(alphabet, undefined, () => 0);
    const second = createFindLetterRound(alphabet, undefined, () => 0.99);

    expect(first.target.upper).not.toBe(second.target.upper);
    expect(first.options.findIndex(option => option.upper === first.target.upper)).not.toBe(
      second.options.findIndex(option => option.upper === second.target.upper),
    );
    expect(first.options).toHaveLength(4);
    expect(second.options).toHaveLength(4);
  });

  it('avoids repeating the last target and preserves the Urdu letter pool', () => {
    const letters = getLearningLetters('ur');
    const first = createFindLetterRound(letters, undefined, () => 0);
    const next = createFindLetterRound(letters, first.target.upper, () => 0);

    expect(next.target.upper).not.toBe(first.target.upper);
    expect(next.options.some(option => option.upper === next.target.upper)).toBe(true);
    expect(next.options).toHaveLength(4);
    expect(next.options.every(option => letters.some(letter => letter.upper === option.upper))).toBe(true);
  });
});
