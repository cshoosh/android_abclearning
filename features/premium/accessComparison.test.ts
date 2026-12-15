import { premiumActivityTitles, freeLearningCopy } from './accessComparison';
import { activities } from '../../data/activityCatalog';
import { miniGames } from '../../domain/miniGames';
import { requiresPremiumActivity } from '../../domain/activityAccess';

test('parents see every gated library activity and extra practice mode exactly once', () => {
  expect(premiumActivityTitles).toHaveLength(9);
  expect(new Set(premiumActivityTitles).size).toBe(premiumActivityTitles.length);
  for (const activity of activities.filter(activity => requiresPremiumActivity(activity.route))) {
    expect(premiumActivityTitles).toContain(activity.title);
  }
  for (const game of miniGames.filter(game => game.premium && game.id !== 'animal-puzzle')) {
    expect(premiumActivityTitles).toContain(game.title);
  }
  expect(premiumActivityTitles).not.toContain('Story Quest');
  expect(freeLearningCopy).toContain('Daily Adventure, Story Quest and celebrations');
});
