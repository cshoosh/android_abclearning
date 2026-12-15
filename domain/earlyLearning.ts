import type { AppLanguage } from "../localization";

export type Random = () => number;
export function shuffled<T>(
  items: readonly T[],
  random: Random = Math.random,
): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const next = Math.min(index, Math.floor(random() * (index + 1)));
    [result[index], result[next]] = [result[next], result[index]];
  }
  return result;
}

export type SoundWord = { id: string; label: string; emoji: string };
export const soundWords: readonly SoundWord[] = [
  { id: "moon", label: "Moon", emoji: "🌙" },
  { id: "monkey", label: "Monkey", emoji: "🐵" },
  { id: "sun", label: "Sun", emoji: "☀️" },
  { id: "snake", label: "Snake", emoji: "🐍" },
  { id: "ball", label: "Ball", emoji: "⚽" },
  { id: "bear", label: "Bear", emoji: "🐻" },
  { id: "cat", label: "Cat", emoji: "🐱" },
  { id: "kite", label: "Kite", emoji: "🪁" },
  { id: "flower", label: "Flower", emoji: "🌼" },
  { id: "frog", label: "Frog", emoji: "🐸" },
  { id: "pizza", label: "Pizza", emoji: "🍕" },
  { id: "panda", label: "Panda", emoji: "🐼" },
  { id: "leaf", label: "Leaf", emoji: "🍃" },
  { id: "rose", label: "Rose", emoji: "🌹" },
  { id: "bird", label: "Sparrow", emoji: "🐦" },
  { id: "goat", label: "Goat", emoji: "🐐" },
  { id: "book", label: "Book", emoji: "📖" },
  { id: "dog", label: "Dog", emoji: "🐶" },
  { id: "whale", label: "Whale", emoji: "🐳" },
  { id: "giraffe", label: "Giraffe", emoji: "🦒" },
  { id: "train", label: "Train", emoji: "🚂" },
  { id: "banana", label: "Banana", emoji: "🍌" },
  { id: "violin", label: "Violin", emoji: "🎻" },
  { id: "lion", label: "Lion", emoji: "🦁" },
  { id: "apple", label: "Apple", emoji: "🍎" },
  { id: "egg", label: "Egg", emoji: "🥚" },
  { id: "cookie", label: "Cookie", emoji: "🍪" },
  { id: "elephant", label: "Elephant", emoji: "🐘" },
  { id: "butterfly", label: "Butterfly", emoji: "🦋" },
  { id: "fish", label: "Fish", emoji: "🐟" },
  { id: "turtle", label: "Turtle", emoji: "🐢" },
  { id: "alligator", label: "Alligator", emoji: "🐊" },
];

// These are sound families in the spoken language, not translated English pairs.
// Korean uses matching initial syllables; English Cat/Kite deliberately crosses spelling.
export const soundFamilies: Record<
  AppLanguage,
  readonly (readonly string[])[]
> = {
  en: [
    ["moon", "monkey"],
    ["sun", "snake"],
    ["ball", "bear"],
    ["cat", "kite"],
    ["flower", "frog"],
    ["pizza", "panda"],
  ],
  ur: [
    ["leaf", "kite", "panda"],
    ["ball", "rose"],
    ["moon", "bird"],
    ["cat", "goat"],
    ["book", "dog"],
  ],
  ko: [
    ["dog", "frog"],
    ["cat", "whale"],
    ["giraffe", "train"],
    ["banana", "violin"],
    ["lion", "apple"],
  ],
  ar: [
    ["moon", "monkey"],
    ["ball", "dog"],
    ["egg", "cookie", "panda"],
    ["elephant", "butterfly"],
    ["fish", "turtle"],
    ["apple", "alligator"],
  ],
};
export type SoundRound = {
  cue: SoundWord;
  answerId: string;
  options: SoundWord[];
  familyIndex: number;
};
export function createSoundRound(
  language: AppLanguage,
  index: number,
  random: Random = Math.random,
): SoundRound {
  const families = soundFamilies[language];
  // Visit each family before repeating, even with a deterministic random source.
  const familyIndex = index % families.length;
  const family = shuffled(families[familyIndex], random);
  const word = (id: string) => soundWords.find((item) => item.id === id)!;
  const distractors = shuffled(
    families.filter((_, candidate) => candidate !== familyIndex),
    random,
  )
    .slice(0, 2)
    .map((family) => word(shuffled(family, random)[0]));
  return {
    cue: word(family[0]),
    answerId: family[1],
    options: shuffled([word(family[1]), ...distractors], random),
    familyIndex,
  };
}

export const tokenColors = ["red", "blue", "yellow"] as const;
export const tokenShapes = ["circle", "square", "triangle"] as const;
export type TokenColor = (typeof tokenColors)[number];
export type TokenShape = (typeof tokenShapes)[number];
export type LearningToken = { color: TokenColor; shape: TokenShape };
export const colorNames: Record<TokenColor, string> = {
  red: "Red",
  blue: "Blue",
  yellow: "Yellow",
};
export const shapeNames: Record<TokenShape, string> = {
  circle: "Circle",
  square: "Square",
  triangle: "Triangle",
};
export function tokenLabel(token: LearningToken) {
  return `${colorNames[token.color]} ${shapeNames[token.shape]}`;
}
export function tokenId(token: LearningToken) {
  return `${token.color}-${token.shape}`;
}

export type SortDimension = "color" | "shape";
export type SortBin = { id: string; label: string; token: LearningToken };
export type SortRound = {
  dimension: SortDimension;
  bins: SortBin[];
  pieces: LearningToken[];
};
export function createSortRound(
  index: number,
  random: Random = Math.random,
): SortRound {
  const dimension = index % 2 === 0 ? "color" : "shape";
  const values = shuffled(
    dimension === "color" ? tokenColors : tokenShapes,
    random,
  ).slice(0, index < 2 ? 2 : 3);
  const bins = values.map((value) => ({
    id: value,
    label:
      dimension === "color"
        ? colorNames[value as TokenColor]
        : shapeNames[value as TokenShape],
    token: {
      color: dimension === "color" ? (value as TokenColor) : "blue",
      shape: dimension === "shape" ? (value as TokenShape) : "circle",
    } as LearningToken,
  }));
  const pieces = shuffled(
    values.flatMap((value) =>
      [0, 1].map((_, index) => ({
        color:
          dimension === "color"
            ? (value as TokenColor)
            : tokenColors[(index + values.indexOf(value)) % tokenColors.length],
        shape:
          dimension === "shape"
            ? (value as TokenShape)
            : tokenShapes[(index + values.indexOf(value)) % tokenShapes.length],
      })),
    ),
    random,
  );
  return { dimension, bins, pieces };
}
export function correctSortBin(round: SortRound, pieceIndex: number) {
  return round.pieces[pieceIndex]?.[round.dimension];
}

export type PatternRound = {
  sequence: LearningToken[];
  answerId: string;
  options: LearningToken[];
};
export function createPatternRound(
  index: number,
  random: Random = Math.random,
): PatternRound {
  const colors = shuffled(tokenColors, random);
  const shapes = shuffled(tokenShapes, random);
  const tokens = colors.map((color, index) => ({
    color,
    shape: shapes[index],
  }));
  const rule =
    index % 3 === 0 ? [0, 1] : index % 3 === 1 ? [0, 0, 1] : [0, 1, 1];
  const length = rule.length * 2;
  const sequence = Array.from(
    { length },
    (_, step) => tokens[rule[step % rule.length]],
  );
  const answer = tokens[rule[length % rule.length]];
  return {
    sequence,
    answerId: tokenId(answer),
    options: shuffled(tokens, random),
  };
}

export type QuantityRelation = "more" | "less" | "same";
export type QuantityRound = {
  left: number;
  right: number;
  answerId: QuantityRelation;
};
export function quantityRelation(
  left: number,
  right: number,
): QuantityRelation {
  return left === right ? "same" : left > right ? "more" : "less";
}
export function createQuantityRound(
  index: number,
  random: Random = Math.random,
): QuantityRound {
  const base = 1 + Math.min(3, Math.floor(random() * 4));
  const extra = 1 + Math.min(1, Math.floor(random() * 2));
  const relation: QuantityRelation = (["more", "less", "same"] as const)[
    index % 3
  ];
  const left = relation === "more" ? base + extra : base;
  const right = relation === "less" ? base + extra : base;
  return { left, right, answerId: quantityRelation(left, right) };
}

export function plateCountMessage(name: string, count: number) {
  return count === 1
    ? `${name} has one apple.`
    : `${name} has ${count} apples.`;
}

export function pieceCountMessage(count: number) {
  return count === 1 ? "1 piece" : `${count} pieces`;
}
