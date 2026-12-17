import { contentPool, FREE_SOUND_FAMILY_COUNT } from './contentAccess';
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
  fullContent = true,
): SoundRound {
  const families = contentPool(soundFamilies[language], fullContent, FREE_SOUND_FAMILY_COUNT);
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
  fullContent = true,
): SortRound {
  const dimension = index % 2 === 0 ? "color" : "shape";
  const values = shuffled(
    dimension === "color" ? tokenColors : tokenShapes,
    random,
  ).slice(0, fullContent ? 3 : 2);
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
            : (fullContent ? tokenColors[(index + values.indexOf(value)) % tokenColors.length] : "blue"),
        shape:
          dimension === "shape"
            ? (value as TokenShape)
            : (fullContent ? tokenShapes[(index + values.indexOf(value)) % tokenShapes.length] : "circle"),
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
  fullContent = true,
): PatternRound {
  const colors = shuffled(tokenColors, random);
  const shapes = shuffled(tokenShapes, random);
  const tokens = colors.map((color, index) => ({
    color,
    shape: shapes[index],
  }));
  const rule =
    !fullContent || index % 3 === 0 ? [0, 1] : index % 3 === 1 ? [0, 0, 1] : [0, 1, 1];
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
  friends: QuantityFriend[];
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
  fullContent = false,
  previousFriends: readonly QuantityFriend[] = [],
): QuantityRound {
  const range = fullContent ? 8 : 4;
  const base = 1 + Math.min(range - 1, Math.floor(random() * range));
  const extra = 1 + Math.min(1, Math.floor(random() * 2));
  const relation: QuantityRelation = (["more", "less", "same"] as const)[
    index % 3
  ];
  const left = relation === "more" ? base + extra : base;
  const right = relation === "less" ? base + extra : base;
  return { left, right, answerId: quantityRelation(left, right), friends: selectQuantityFriends(2, random, previousFriends) };
}

export const quantityFriends = [
  { name: 'Lion', emoji: '🦁', foodEmoji: '🥩', addLabel: 'Add one piece of meat' },
  { name: 'Rabbit', emoji: '🐰', foodEmoji: '🥕', addLabel: 'Add one carrot' },
  { name: 'Elephant', emoji: '🐘', foodEmoji: '🍃', addLabel: 'Add one leaf' },
  { name: 'Monkey', emoji: '🐵', foodEmoji: '🍌', addLabel: 'Add one banana' },
  { name: 'Cat', emoji: '🐱', foodEmoji: '🐟', addLabel: 'Add one fish' },
  { name: 'Bear', emoji: '🐻', foodEmoji: '🫐', addLabel: 'Add one berry' },
] as const;

export type QuantityFriend = (typeof quantityFriends)[number];
function selectQuantityFriends(count: number, random: Random, previous: readonly QuantityFriend[] = []): QuantityFriend[] {
  const pool = shuffled(quantityFriends, random);
  const selected = pool.slice(0, count);
  if (selected.every(friend => previous.some(old => old.name === friend.name))) {
    const replacement = pool.find(friend => !previous.some(old => old.name === friend.name));
    if (replacement) selected[count - 1] = replacement;
  }
  return selected;
}

export function plateCountMessage(name: string, count: number) {
  if (name === 'Lion') return count === 1 ? 'Lion has one piece of meat.' : `Lion has ${count} pieces of meat.`;
  if (name === 'Rabbit') return count === 1 ? 'Rabbit has one carrot.' : `Rabbit has ${count} carrots.`;
  if (name === 'Elephant') return count === 1 ? 'Elephant has one leaf.' : `Elephant has ${count} leaves.`;
  if (name === 'Monkey') return count === 1 ? 'Monkey has one banana.' : `Monkey has ${count} bananas.`;
  if (name === 'Cat') return count === 1 ? 'Cat has one fish.' : `Cat has ${count} fish.`;
  if (name === 'Bear') return count === 1 ? 'Bear has one berry.' : `Bear has ${count} berries.`;
  throw new Error(`Unknown plate animal: ${name}`);
}

export function pieceCountMessage(count: number) {
  return count === 1 ? "1 piece" : `${count} pieces`;
}

export type ThreePlateRound = { counts: number[]; most: boolean; answerIndex: number; friends: QuantityFriend[] };
export function createThreePlateRound(index: number, random: Random = Math.random, previousFriends: readonly QuantityFriend[] = []): ThreePlateRound {
  const start = 1 + Math.min(5, Math.floor(random() * 6));
  const counts = shuffled([start, start + 2, start + 4], random);
  const most = index % 2 === 0;
  return { counts, most, answerIndex: counts.indexOf(most ? Math.max(...counts) : Math.min(...counts)), friends: selectQuantityFriends(3, random, previousFriends) };
}
export function createEqualPlateRound(index: number, random: Random = Math.random, previousFriends: readonly QuantityFriend[] = []) {
  const target = 2 + Math.min(8, Math.floor(random() * 9));
  const smaller = Math.max(1, target - 1 - index % 3);
  const smallerIndex = index % 2;
  return { target, smallerIndex, friends: selectQuantityFriends(2, random, previousFriends), counts: smallerIndex === 0 ? [smaller, target] : [target, smaller] };
}
