import {
  colorNames,
  correctSortBin,
  createPatternRound,
  createQuantityRound,
  createSortRound,
  createSoundRound,
  pieceCountMessage,
  plateCountMessage,
  quantityRelation,
  shapeNames,
  soundFamilies,
  soundWords,
  tokenColors,
  tokenId,
  tokenLabel,
  tokenShapes,
} from "./earlyLearning";
import { translateText } from "../localization";
import { getCategoryActivities } from "../data/activityCatalog";

const languages = ["en", "ur", "ko", "ar"] as const;
test.each(languages)(
  "%s sound rounds have exactly one sound-family match, never the cue picture",
  (language) => {
    soundFamilies[language].forEach((family, index) => {
      for (const random of [() => 0, () => 0.5, () => 0.999]) {
        const round = createSoundRound(language, index, random);
        expect(round.options).toHaveLength(3);
        expect(new Set(round.options.map((word) => word.id)).size).toBe(3);
        expect(
          round.options.filter((word) => family.includes(word.id)),
        ).toHaveLength(1);
        expect(
          round.options.find((word) => word.id === round.answerId),
        ).toBeDefined();
        expect(round.options.map((word) => word.id)).not.toContain(
          round.cue.id,
        );
        expect(soundWords.some((word) => word.id === round.cue.id)).toBe(true);
      }
    });
  },
);

test("native sound families survive translation and English sound matching crosses spelling", () => {
  const label = (id: string, locale: (typeof languages)[number]) =>
    translateText(soundWords.find((word) => word.id === id)!.label, locale);
  expect(soundFamilies.en).toContainEqual(["cat", "kite"]);
  for (const locale of ["ur", "ar"] as const) {
    for (const family of soundFamilies[locale]) {
      expect({
        locale,
        family,
        initials: family.map((id) => label(id, locale)[0]),
      }).toEqual({
        locale,
        family,
        initials: family.map(() => label(family[0], locale)[0]),
      });
    }
  }
  for (const family of soundFamilies.ko) {
    expect(new Set(family.map((id) => label(id, "ko")[0])).size).toBe(1);
  }
  expect(label("bird", "ur")).toBe("چڑیا");
  expect(label("goat", "ur")).toBe("بکری");
  expect(label("fish", "ar")).toBe("سمكة");
});

test("sorting varies the irrelevant attribute and offers exactly one valid bin for every piece", () => {
  for (let index = 0; index < 6; index++) {
    const round = createSortRound(index, () => 0.4);
    expect(round.dimension).toBe(index % 2 === 0 ? "color" : "shape");
    expect(round.bins).toHaveLength(index < 2 ? 2 : 3);
    round.pieces.forEach((piece, index) => {
      expect(
        round.bins.filter((bin) => bin.id === correctSortBin(round, index)),
      ).toHaveLength(1);
      expect(round.bins.some((bin) => bin.id === piece[round.dimension])).toBe(
        true,
      );
    });
    const other = round.dimension === "color" ? "shape" : "color";
    expect(
      new Set(round.pieces.map((piece) => piece[other])).size,
    ).toBeGreaterThan(1);
  }
});

test("patterns have two full repeats of AB, AAB or ABB and exactly one valid continuation", () => {
  const rules = [
    [0, 1],
    [0, 0, 1],
    [0, 1, 1],
  ];
  for (let index = 0; index < rules.length; index++) {
    const round = createPatternRound(index, () => 0.5);
    expect(round.sequence).toHaveLength(rules[index].length * 2);
    expect(round.sequence.slice(0, rules[index].length)).toEqual(
      round.sequence.slice(rules[index].length),
    );
    expect(round.answerId).toBe(tokenId(round.sequence[0]));
    expect(
      round.options.filter((token) => tokenId(token) === round.answerId),
    ).toHaveLength(1);
    expect(new Set(round.options.map(tokenId)).size).toBe(3);
  }
});

test("comparison sessions include more, less and equal with small bounded quantities", () => {
  for (const value of [0, 0.5, 0.999]) {
    const rounds = [0, 1, 2].map((index) =>
      createQuantityRound(index, () => value),
    );
    expect(rounds.map((round) => round.answerId)).toEqual([
      "more",
      "less",
      "same",
    ]);
    rounds.forEach((round) => {
      expect(round.answerId).toBe(quantityRelation(round.left, round.right));
      for (const count of [round.left, round.right]) {
        expect(count).toBeGreaterThanOrEqual(1);
        expect(count).toBeLessThanOrEqual(6);
      }
    });
  }
});

test("new activities are reachable in the requested categories", () => {
  expect(getCategoryActivities("letters").map((item) => item.id)).toContain(
    "sound-detective",
  );
  expect(getCategoryActivities("numbers").map((item) => item.id)).toEqual(
    expect.arrayContaining(["sort-pattern", "more-less-same"]),
  );
});

test.each(["ur", "ko", "ar"] as const)(
  "all generated learning content, native labels and spoken copy localize in %s",
  (language) => {
    const samples = [
      "Sound Detective",
      "Sort & Pattern",
      "More, Less, Same",
      "Sort",
      "Patterns",
      "More",
      "Less",
      "Same",
      "Find the same starting sound",
      "Hear the clue",
      "You found the matching sound!",
      "No sound? Ask a grown-up to say the picture names.",
      "Grown-up tip: find two things at home that start with the same sound.",
      "Sort by color",
      "Sort by shape",
      "Tap the basket for this piece.",
      "Everything is in its place!",
      "Grown-up tip: sort real toys by color or shape together.",
      "What comes next in the pattern?",
      "Next in the pattern",
      "Look at the repeating pieces. Choose the next one.",
      "You found the pattern!",
      "Grown-up tip: make a clap, tap, clap, tap pattern together.",
      "Look at Lion’s plate. Compared with Rabbit, Lion has…",
      "Tap a plate to count together.",
      "You compared the plates!",
      "Grown-up tip: give each toy one snack and compare the groups.",
      "You earned a star! Try another little adventure.",
      ...soundWords.flatMap((word) => [
        word.label,
        `Hear picture name: ${word.label}`,
        `Listen to ${word.label}. Find the same starting sound.`,
        `${word.label} matches! Listen to the beginning again.`,
      ]),
      ...tokenColors.flatMap((color) =>
        tokenShapes.map((shape) => tokenLabel({ color, shape })),
      ),
      ...Object.values(colorNames)
        .concat(Object.values(shapeNames))
        .map((label) => `Put the piece in ${label}`),
      ...[0, 1, 2].map((index) => `Round ${index + 1} of 3`),
      ...[0, 1, 2, 4, 6].flatMap((count) => [
        pieceCountMessage(count),
        `${count} of 6 sorted`,
        plateCountMessage("Lion", count),
        plateCountMessage("Rabbit", count),
      ]),
      ...tokenColors.flatMap((color) =>
        tokenShapes.map(
          (shape) =>
            `Pattern step 1: ${translateText(tokenLabel({ color, shape }), language)}`,
        ),
      ),
    ];
    for (const source of samples) {
      const translated = translateText(source, language);
      expect(translated).not.toBe(source);
      expect(translated).toMatch(
        language === "ko" ? /[가-힣]/ : /[\u0600-\u06ff]/,
      );
    }
  },
);

test.each(['ur', 'ko', 'ar'] as const)('sound picture accessibility names preserve translated vocabulary in %s', language => {
  for (const word of soundWords) {
    expect(translateText(`Hear picture name: ${word.label}`, language)).toContain(translateText(word.label, language));
  }
});
