// Only catalog IDs cross the analytics boundary. Never pass profiles, answers or URL parameters.
export const activityRoutes: Record<string, string> = {
  '/drawing': 'drawing',
  '/sound-detective': 'sound_detective', '/sort-pattern': 'sort_pattern', '/more-less-same': 'more_less_same',
  '/': 'home', '/play': 'play', '/learn': 'learn', '/tracing': 'tracing',
  '/animals': 'animals', '/matching': 'matching', '/colors-shapes': 'colors_shapes',
  '/games': 'mini_games', '/stickers': 'stickers', '/counting': 'counting',
  '/animal-homes': 'animal_homes', '/memory': 'memory', '/find-letter': 'find_letter',
  '/adventure': 'daily_adventure', '/animal-band': 'animal_band',
  '/teach-lion': 'teach_lion', '/story-quest': 'story_quest', '/story-maker': 'story_maker',
  '/celebrate': 'celebrate',
  '/balloon-pop': 'balloon_pop', '/first-letter': 'first_letter',
  '/color-pop': 'color_pop', '/shape-hunt': 'shape_hunt', '/count-stars': 'count_stars',
  '/find-animal': 'animal_puzzle', '/letter-bubbles': 'letter_bubbles',
};
export const rewardActivities: Record<string, string> = {
  'sound-detective': 'sound_detective', 'sort-pattern': 'sort_pattern', 'more-less-same': 'more_less_same',
  trace: 'tracing', match: 'matching', 'animal-homes': 'animal_homes',
  'memory-match': 'memory', 'daily-adventure': 'daily_adventure',
  'find-letter': 'find_letter', 'animal-band': 'animal_band',
  'teach-lion': 'teach_lion', 'story-quest': 'story_quest', 'count-and-feed': 'counting',
  'Balloon Pop': 'balloon_pop', 'Animal Match': 'animal_match', 'First Letter': 'first_letter',
  'Color Pop': 'color_pop', 'Shape Hunt': 'shape_hunt', 'Count the Stars': 'count_stars',
  'Animal Puzzle': 'animal_puzzle', 'Letter Bubbles': 'letter_bubbles',
};
