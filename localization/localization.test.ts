import { plateCountMessage, quantityFriends } from '../domain/earlyLearning';
import { contentPacks } from '../domain/contentAccess';
import { comparisonHeadings, freeLearningCopy, premiumExtrasCopy } from '../features/premium/accessComparison';
import { privacyPolicyContent } from '../data/privacyPolicy';
import { isRTL, localizeDigits, speechLocale, translateColorShapeName, translateLearningWord, translateText } from '.';
import { alphabet, animals } from '../data/content';
import { getLearnScreenLetters, getLearningLetters } from '../data/learningLetters';
import { createCountRounds, createAnimalHomeRounds, homeChoices } from '../data/playActivities';
import { createMiniGameRound, miniGames } from '../domain/miniGames';
import { colorsAndShapes } from '../data/content';
import { getColorShapeFact } from '../data/colorShapeFacts';
import { getStickerFact } from '../data/stickerFacts';

import { friends, habitatCopy, playgroundTitle } from '../features/friends-playground/friends';

describe('language support', () => {
  it.each(['ur', 'ko', 'ar'] as const)('localizes compact quantity modes in %s', language => {
    for (const label of ['Compare', '3 plates', 'Make equal']) {
      expect(translateText(label, language)).not.toBe(label);
    }
  });
  it.each(['ur', 'ko', 'ar'] as const)('localizes artwork export and native save permission in %s', language => {
    for (const source of ['Share Drawing', 'Save Drawing', 'Made with ABC Friends', 'Hold to share or save',
      'Preparing your drawing…', 'Drawing saved!', 'Could not share or save the drawing. Please try again.', 'Save your drawings to Photos.']) {
      expect(translateText(source, language)).not.toBe(source);
    }
    const config = require('../app.json').expo;
    const native = require(`./native/${language}.json`);
    expect(config.locales[language]).toBe(`./localization/native/${language}.json`);
    expect(native.ios.NSPhotoLibraryAddUsageDescription).toBe(translateText('Save your drawings to Photos.', language));
  });
  it.each(['ur', 'ko', 'ar'] as const)('localizes drawing controls and accessibility copy in %s', language => {
    for (const source of ['Tap any part and color it!',
      'Choose a color, then draw on any part. Each stroke stays inside the part you touch first.',
      'Color the glowing area!', 'Next area',
      'Move your finger to color the highlighted area. The color stays inside.',
      'Draw Friends', 'Draw friends and learn their letters',
      'Draw over the friend and letter!', 'Hear letter and friend',
      'Free Drawing', 'Draw pictures and trace letters',
      'Choose a color and draw with your finger!', 'Drawing canvas',
      'Drag your finger to draw. Use Undo to remove the last stroke.',
      'Thin brush', 'Medium brush', 'Thick brush', 'Undo', 'Clear',
      'Blue', 'Red', 'Orange', 'Green', 'Purple', 'Pink']) {
      expect(translateText(source, language)).not.toBe(source);
    }
  });
  it.each(['ur', 'ko', 'ar'] as const)('localizes the playground, habitat names and game controls in %s', language => {
    for (const source of [playgroundTitle, 'Premium animal. Ask a grown-up to unlock.', ...friends.flatMap(friend => Object.values(habitatCopy(friend)))]) {
      expect(translateText(source, language)).not.toBe(source);
    }
  });

  it.each(['ur', 'ko', 'ar'] as const)('localizes the selection-screen music toggle in %s', language => {
    for (const label of ['Music on', 'Music off']) {
      expect(translateText(label, language)).not.toBe(label);
    }
  });

  it.each(['ur', 'ko', 'ar'] as const)('localizes the first-play prompt in %s', language => {
    const prompt = 'Tap a friend to play peekaboo!';
    expect(translateText(prompt, language)).not.toBe(prompt);
  });

  it('localizes the lion mascot accessibility label', () => {
    const label = 'A friendly lion mascot';
    for (const language of ['ur', 'ko', 'ar'] as const) {
      expect(translateText(label, language)).not.toBe(label);
    }
  });

  it('localizes the animal sound hint in every supported language', () => {
    const copy = 'Tap an animal to hear its sound!';
    for (const language of ['ur', 'ko', 'ar'] as const) {
      expect(translateText(copy, language)).not.toBe(copy);
    }
  });

  it('keeps English as the safe fallback and translates Urdu interface strings', () => {
    expect(translateText('Animal Homes', 'en')).toBe('Animal Homes');
    expect(translateText('Animal Homes', 'ur')).toBe('جانوروں کے گھر');
    expect(translateText('🎵  Music', 'ur')).toBe('🎵  موسیقی');
    expect(translateText('A newly added English label', 'ur')).toBe('A newly added English label');
  });

  it('translates featured activity titles and subtitles in every supported language', () => {
    const copy = [
      'Let’s play!',
      "Today's 5-minute adventure",
      'Today’s 5-minute adventure',
      'Animal Band',
      'Make a song with your animal friends.',
      'Build a Little Story',
      'Pick a friend, a place, and a surprise.',
    ];
    for (const language of ['ur', 'ko', 'ar'] as const) {
      for (const text of copy) {
        expect(translateText(text, language)).not.toBe(text);
      }
    }
  });

  it('localizes the full Story Maker flow and generated story copy', () => {
    const staticCopy = [
      'Build a Little Story',
      'You are the story maker!',
      'Who is your story about?',
      'Where will your friend go?',
      'What will your friend find?',
      'Your very own story is ready!',
      'Read it again',
      'Read my story',
      'Make another story ✨',
      'Make another story',
      '‹ Back',
      'PREMIUM',
      'Sunny Garden',
      'Rainbow Lake',
      'Moonlit Jungle',
      'a singing golden star',
      'a tiny magic drum',
      'a bright red balloon',
    ];
    const friends = ['Bear', 'Rabbit', 'Frog', 'Monkey', 'Zebra', 'Panda'];
    const places = ['the Sunny Garden', 'the Rainbow Lake', 'the Moonlit Jungle'];
    const treasures = ['a singing golden star', 'a tiny magic drum', 'a bright red balloon'];

    for (const language of ['ur', 'ko', 'ar'] as const) {
      for (const text of staticCopy) expect(translateText(text, language)).not.toBe(text);
      expect(translateText('Rainbow Lake, Premium choice. Ask a grown-up to unlock.', language)).not.toMatch(/^Rainbow Lake/);
      for (const friend of friends) {
        for (const place of places) {
          for (const treasure of treasures) {
            const story = `One bright day, ${friend} went to ${place}. There, ${friend} found ${treasure}! They shared the surprise with their friends, and everyone danced all the way home.`;
            expect(translateText(story, language)).not.toBe(story);
          }
        }
      }
    }
  });

  it('translates featured sections, Teach the Lion copy, and Animal Band guidance', () => {
    const copy = [
      'Featured activities',
      'All activities',
      'FEATURED ACTIVITY',
      'Teach the Lion!',
      'He makes silly mistakes. Can you help?',
      'Try again',
      'Next lesson',
      'Finish lesson',
      'Tap the right friend!',
      'Tap its first letter!',
      'What letter starts this animal?',
      'Hear the animal clue',
      'You taught Lion!',
      'Try another lesson pack',
      'Play free lessons again',
      'Unlock 6 more lessons',
      'Lion learned three letters because you helped. A new lesson pack is ready!',
      'Lion learned three letters because you helped. You can play these free lessons again.',
      'You are a wonderful teacher! Lion learned three new letters.',
      'Make a beat with animal sounds!',
      'Pick at least two friends. Then tap the beat dots or generate a groove.',
      'Three animal sounds are free. Premium opens all six sounds and more ways to mix.',
      'Your beat grid',
      'Beat kit on · Kick + snare + hats',
      'Beat kit off',
      'Clear stage',
      'Surprise groove',
      'Play groove',
      'Stop',
      'Premium unlocks three more animal sounds for your grooves.',
    ];
    const dynamicCopy = [
      'CHAPTER 3',
      'B is for Lion?',
      'Lion made a silly mistake! Tap the friend whose name starts with B.',
      "That's right! C is for Cat! 🎉",
      'Good try! Look for the friend whose name starts with Z.',
      'Good try! Find the animal whose name starts with Z.',
      'You taught me! B is for Bear.',
    ];

    for (const language of ['ur', 'ko', 'ar'] as const) {
      for (const text of [...copy, ...dynamicCopy]) {
        expect(translateText(text, language)).not.toBe(text);
      }
    }

    expect(translateText('Teach the Lion!', 'ur')).toBe('Lion کو سکھائیں!');
    expect(translateText('B is for Lion?', 'ur')).toBe('کیا Lion حرف B سے شروع ہوتا ہے؟');
    expect(translateText("That's right! C is for Cat! 🎉", 'ur')).toBe('بالکل درست! Cat حرف C سے شروع ہوتا ہے! 🎉');
    expect(translateText('You taught me! B is for Bear.', 'ur')).toBe('آپ نے مجھے سکھایا! Bear حرف B سے شروع ہوتا ہے۔');
  });

  it('translates completion messages used by memory, matching, and find-letter games', () => {
    for (const language of ['ur', 'ko', 'ar'] as const) {
      for (const text of ['You found every friend!', 'Well matched!', 'You found it!']) {
        expect(translateText(text, language)).not.toBe(text);
      }
    }
  });

  it('translates the complete sound instruction without leaving English fragments', () => {
    const instruction = 'Tap an animal with 🔊 to hear its sound!';
    for (const language of ['ur', 'ko', 'ar'] as const) {
      const translated = translateText(instruction, language);
      expect(translated).not.toBe(instruction);
      expect(translated.toLowerCase()).not.toContain('its sound');
      expect(translateText('Hear it', language).toLowerCase()).not.toContain('it');
    }
    expect(translateText('Hear it', 'ur')).toBe('سنیں');
  });

  it('translates dynamic prompts and preserves the English learning word alongside Urdu', () => {
    expect(translateText('Can you feed Lion?', 'ur')).toContain('شیر');
    expect(translateText('Tap 3 bananas!', 'ur')).toContain('3');
    expect(translateLearningWord('Apple', 'ur')).toBe('سیب');
    expect(translateLearningWord('Cat', 'ur')).toBe('بلی');
    expect(translateText('Pop the balloon with the letter Z', 'ur')).toContain('Z');
    expect(translateText('Tap the lowercase letter for A', 'ur')).toContain('A');
    expect(translateText('Tap the animal called Fox', 'ur')).toContain('لومڑی');
  });

  it('covers home, sticker, activity, and parent status copy that was previously missed', () => {
    for (const text of [
      'Language',
      'Unlock every activity',
      'Ask a grown-up to open the Parent area.',
      'Eight changing mini-games',
      'Which letter starts this word?',
      'Which letter starts this animal’s name?',
      'Trace the big letter with your finger to earn a star!',
      'You earned a star! Trace the next letter.',
      'Follow the letter shape. Little lines are okay!',
      'Pick the name of this color',
      'Pick the name of this shape',
      'How many stars?',
      'Choose app language',
      'Close',
      'Opens language choices',
      'Getting our jungle ready…',
      'Finish an activity to earn a star and a sticker reward.',
      'Find B in Find the Letter. Tap it to earn the Bear sticker.',
      'Play Count & Feed for a star and a surprise sticker. Keep playing to collect Lion.',
      'COLLECTED ✓',
      'Turn voice off',
      'ON',
      'OFF',
      'Hear the letter Z',
      '4 stars',
      'That’s Red! 🌈',
    ]) {
      expect(translateText(text, 'ur')).not.toBe(text);
    }
  });

  it('translates every alphabet example word and animal currently in the app', () => {
    for (const item of alphabet) expect(translateLearningWord(item.word, 'ur')).not.toBe(item.word);
    for (const animal of animals) expect(translateText(animal.name, 'ur')).not.toBe(animal.name);
  });

  it('selects a native Urdu alphabet and Urdu example vocabulary in Urdu mode', () => {
    const urduLetters = getLearningLetters('ur');
    expect(urduLetters.length).toBe(37);
    expect(urduLetters[0]).toMatchObject({ upper: 'ا', lower: 'ا', word: 'انار' });
    expect(new Set(urduLetters.map(letter => letter.upper)).size).toBe(urduLetters.length);
    expect(getLearningLetters('en')[0].upper).toBe('A');
    expect(translateText('Learn ABC', 'ur')).toBe('انگریزی حروف سیکھیں');
  });

  it('uses English A–Z on the Learn ABC screen in Urdu and Arabic modes', () => {
    expect(getLearnScreenLetters('ur').map(letter => letter.upper)).toEqual(alphabet.map(letter => letter.upper));
    expect(getLearnScreenLetters('ar').map(letter => letter.upper)).toEqual(alphabet.map(letter => letter.upper));
    expect(translateText('Learn ABC', 'ur')).toBe('انگریزی حروف سیکھیں');
  });

  it('keeps Meet companions for native Urdu animal examples and every English letter', () => {
    const urduAnimalExamples = getLearningLetters('ur').filter(letter => letter.animal);
    expect(urduAnimalExamples.map(letter => letter.animal)).toEqual([
      'Goat', 'Butterfly', 'Bird', 'Rabbit', 'Giraffe', 'Lion', 'Parrot', 'Fish', 'Elephant', 'Horse',
    ]);
    expect(urduAnimalExamples.every(letter => letter.animalEmoji)).toBe(true);
    expect(urduAnimalExamples.every(letter => translateLearningWord(letter.animal!, 'ur') !== letter.animal)).toBe(true);
    expect(getLearningLetters('en').every(letter => letter.animal && letter.animalEmoji)).toBe(true);
  });

  it('keeps the G example distinct from its Meet animal and uses zoo animals for Zoo', () => {
    const giraffeLetter = alphabet.find(letter => letter.upper === 'G');
    const zooLetter = alphabet.find(letter => letter.upper === 'Z');
    expect(giraffeLetter).toMatchObject({ word: 'Grapes', emoji: '🍇', animal: 'Giraffe' });
    expect(giraffeLetter?.word).not.toBe(giraffeLetter?.animal);
    expect(zooLetter).toMatchObject({ word: 'Zoo', emoji: '🦁🐘🐒', animal: 'Zebra' });
    expect(translateLearningWord('Grapes', 'ur')).toBe('انگور');
  });

  it('includes Bear, Jaguar, Monkey, and Yak as clearly paired ABC animal words', () => {
    const animalWords = Object.fromEntries(
      alphabet
        .filter(letter => ['B', 'J', 'M', 'Y'].includes(letter.upper))
        .map(letter => [letter.upper, letter.animal]),
    );
    expect(animalWords).toEqual({ B: 'Bear', J: 'Jaguar', M: 'Monkey', Y: 'Yak' });
  });

  it('provides direction and speech metadata for each supported language', () => {
    expect(isRTL('ur')).toBe(true);
    expect(isRTL('en')).toBe(false);
    expect(speechLocale('ur')).toBe('ur-PK');
    expect(speechLocale('en')).toBe('en-US');
    expect(isRTL('ko')).toBe(false);
    expect(speechLocale('ko')).toBe('ko-KR');
    expect(translateText('Choose app language', 'ko')).toBe('앱 언어 선택');
    expect(translateLearningWord('Apple', 'ko')).toBe('사과');
  });

  it('translates Korean activity prompts and feedback through full game rounds', () => {
    for (const game of miniGames) {
      const round = createMiniGameRound(game.id, undefined, () => 0.25, 'ko');
      expect(translateText(round.prompt, 'ko')).not.toBe(round.prompt);
      expect(translateText(round.prompt, 'ko')).toMatch(/[가-힣]/);
    }
    for (const colorOrShape of colorsAndShapes) {
      expect(translateColorShapeName(colorOrShape.name, 'ko')).not.toBe(colorOrShape.name);
    }
    expect(translateText('A! You found it! Great job!', 'ko')).toContain('정말 잘했어요');
    expect(translateText('A. Try another letter!', 'ko')).toContain('다른 글자');
  });

  it('keeps Korean animal home and feeding instructions localized for every content item', () => {
    for (const round of createAnimalHomeRounds()) {
      expect(translateText(`Where does ${round.animal} live?`, 'ko')).toMatch(/[가-힣]/);
      const home = homeChoices.find(choice => choice.id === round.home)!;
      expect(translateText(`Yes! The ${round.animal} lives in the ${home.name}.`, 'ko')).toMatch(/[가-힣]/);
    }
    for (const activity of createCountRounds()) {
      expect(translateText(`Can you feed ${activity.friend}?`, 'ko')).toMatch(/[가-힣]/);
      expect(translateText(`Tap ${activity.target} ${activity.food}!`, 'ko')).toMatch(/[가-힣]/);
      expect(translateText(`Give ${activity.friend} ${activity.target} ${activity.food}`, 'ko')).toMatch(/[가-힣]/);
      expect(translateText(`Hooray! ${activity.friend} is full!`, 'ko')).toMatch(/[가-힣]/);
    }
  });

  it('provides Korean names and facts for every animal, color, shape, and mini-game tab', () => {
    for (const animal of animals) {
      expect(translateLearningWord(animal.name, 'ko')).toMatch(/[가-힣]/);
      expect(getStickerFact(animal.name, 'ko')).toMatch(/[가-힣]/);
    }
    for (const item of colorsAndShapes) {
      expect(translateColorShapeName(item.name, 'ko')).toMatch(/[가-힣]/);
      expect(getColorShapeFact(item.name, 'ko')).toMatch(/[가-힣]/);
    }
    for (const game of miniGames) expect(translateText(game.tab, 'ko')).toMatch(/[가-힣]/);
  });
});

it('localizes analytics controls and disclosure in every supported language', () => {
  const strings = [
  "Optional usage analytics",
  "Share usage analytics",
  "Usage analytics is off",
  "Usage analytics is on",
  "On Android, a parent can choose to share activity navigation, foreground time, interaction and retry counts, round completion and reward counts, language and sound settings, free/trial/Premium access status, parent-area and purchase-flow stages, and story-media loading outcomes with Google Firebase Analytics to help improve the app. This is off by default. Firebase processes an app installation identifier and basic device information. We do not send nicknames, avatars, answers or saved learning progress, and advertising features are disabled. Turning this off stops future collection and clears analytics data on this device; it does not delete data already received by Google. Learning works without analytics.",
  "Last updated: December 10, 2026"
];
  for (const language of ['ur', 'ko', 'ar'] as const) {
    for (const value of strings) expect(translateText(value, language)).not.toBe(value);
  }
});

it('localizes the revised parent choices policy', () => {
  const paragraph = privacyPolicyContent.sections.find(section => section.title.en === '7. Children and parents’ choices')!.paragraphs[0];
  expect(paragraph.ur).not.toBe(paragraph.en);
  for (const language of ['ko', 'ar'] as const) expect(translateText(paragraph.en, language)).not.toBe(paragraph.en);
});

it.each(['ur', 'ko', 'ar'] as const)('localizes every category, merged activity and native lock hint in %s', language => {
  const { activityCategories, homeActivities } = require('../data/activityCatalog') as typeof import('../data/activityCatalog');
  const sources = [
    ...activityCategories.flatMap(category => [category.title, category.subtitle]),
    ...homeActivities.flatMap(activity => [activity.title, activity.subtitle]),
    'Explore activities', 'Letters', 'Explore', 'Numbers', 'Find the Animal',
    'Premium activity. Ask a grown-up to unlock.',
    'Let’s find the first letter in the word!', 'Listen and find the animal friend!',
  ];
  for (const source of sources) expect(translateText(source, language)).not.toBe(source);
  for (const letter of ['A', 'Z', 'ا', 'ب']) {
    for (const source of [`${letter}! You found it!`, `${letter}. Try another letter!`]) {
      const translated = translateText(source, language);
      expect(translated).not.toBe(source);
      expect(translated).toContain(letter);
    }
  }
});

it.each(['ur', 'ko', 'ar'] as const)('localizes the new early-learning routes and their instructions in %s', language => {
  const copy = ['Sound Detective', 'Sort & Pattern', 'More, Less, Same', 'Listen for the same starting sound',
    'Sort pieces and finish patterns', 'Compare two plates of snacks', 'Sort', 'Patterns', 'More', 'Less', 'Same',
    'Find the same starting sound', 'Hear the clue', 'What comes next in the pattern?',
    'Look at Lion’s plate. Compared with Rabbit, Lion has…', 'Tap a plate to count together.',
    'No sound? Ask a grown-up to say the picture names.', 'You earned a star! Try another little adventure.'];
  for (const source of copy) expect(translateText(source, language)).not.toBe(source);
  for (const name of ['Moon', 'Sparrow', 'Fish', 'Violin']) {
    expect(translateText(`Listen to ${name}. Find the same starting sound.`, language)).toContain(translateText(name, language));
  }
});


describe('Premium access comparison copy', () => {
  it.each(['ur', 'ko', 'ar'] as const)('localizes every comparison heading, activity and starter limit in %s', language => {
    const copy = ['All letters, animals and sounds are ready to play.', 'Ask a grown-up to open more.', 'You helped Lion learn 3 letters. Try some more!', 'You helped Lion learn 3 letters. Play again!', 'Try more letters', ...Object.values(contentPacks).flatMap(activity => Object.values(activity)), ...Object.values(comparisonHeadings), ...freeLearningCopy, ...premiumExtrasCopy];
    for (const source of copy) {
      expect(translateText(source, language)).not.toBe(source);
    }
  });
});


describe('new drawing, quantity and story instructions', () => {
  it.each(['ur', 'ko', 'ar'] as const)('uses localized simple instructions in %s', language => {
    const copy = ['Look at Lion’s apples. More, less or the same?', 'Who has the most apples?', 'Who has the fewest apples?', 'Both plates are the same!', 'Add an apple', 'Make them the same', '3 plates', 'White paper', 'Blue sky', 'Green garden', 'Tap a friend. Let’s play a story!', 'Tap a friend', 'Let’s help our friend!', 'Let’s go!', 'Play another story', 'Give Lion more apples. Make both plates the same.', 'Give Rabbit more apples. Make both plates the same.', 'Tap B.', 'Tap R.', 'Tap F.'];
    for (const source of copy) expect(translateText(source, language)).not.toBe(source);
  });
});


it.each(['ur', 'ko', 'ar'] as const)('localizes larger plate counts and the third animal in %s', language => {
  for (const name of ['Lion', 'Rabbit', 'Elephant']) for (const count of [1, 6, 10]) {
    const source = plateCountMessage(name, count);
    const translated = translateText(source, language);
    expect(translated).not.toBe(source);
    if (count > 1) expect(translated).toContain(localizeDigits(String(count), language));
  }
});


it.each(['ur', 'ko', 'ar'] as const)('localizes animal-specific quantity food and prompts in %s', language => {
  for (const source of ['Look at Lion’s food. More, less or the same?', 'Who has the most food?', 'Who has the fewest pieces of food?',
    'Give Lion more food. Make both plates the same.', 'Give Rabbit more food. Make both plates the same.', ...quantityFriends.map(friend => friend.addLabel)]) {
    expect(translateText(source, language)).not.toBe(source);
  }
});


it.each(['ur', 'ko', 'ar'] as const)('localizes clear sorting instructions in %s', language => {
  for (const source of ['Match the color', 'Match the shape', 'Tap the basket with the same color.', 'Tap the basket with the same shape.',
    'Match the color. Tap the basket with the same color.', 'Match the shape. Tap the basket with the same shape.']) {
    expect(translateText(source, language)).not.toBe(source);
  }
});


it.each(['ur', 'ko', 'ar'] as const)('localizes randomized animal plates and their food in %s', language => {
  for (const friend of quantityFriends) {
    for (const source of [`Look at ${friend.name}’s food. More, less or the same?`,
      `Give ${friend.name} more food. Make both plates the same.`, friend.addLabel,
      ...[0, 1, 2, 10].map(count => plateCountMessage(friend.name, count))]) {
      expect(translateText(source, language)).not.toBe(source);
    }
  }
});
