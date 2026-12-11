import { createAnimalHomeRounds } from '../data/playActivities';
import { translateText } from '.';

it('localizes story prompts, hints and success for every animal in each language', () => {
  for (const language of ['ur', 'ko', 'ar'] as const) {
    const clue = 'Look! A little clue. Try this home.';
    expect(translateText(clue, language)).not.toBe(clue);
    for (const round of createAnimalHomeRounds()) {
      expect(round.choices).toHaveLength(4);
      expect(round.choices.filter(home => home.id === round.home)).toHaveLength(1);
      for (const source of [`Help ${round.animal} find a home!`, `Hooray! ${round.animal} is home!`]) {
        const translated = translateText(source, language);
        expect(translated).not.toBe(source);
        expect(translated).not.toContain(round.animal);
        expect(translated).not.toMatch(/\{\w+\}/);
      }
    }
  }
});
