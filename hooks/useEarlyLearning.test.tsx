import React from "react";
import {
  useSoundDetective,
  useSorting,
  usePatterns,
  useQuantities,
} from "./useEarlyLearning";
import { correctSortBin } from "../domain/earlyLearning";

const renderer = require("react-test-renderer");
const mockReward = jest.fn();
const mockRetry = jest.fn();
const mockState = {
  language: "en" as const,
  hydrated: true,
  voice: false,
  reward: mockReward,
};
jest.mock("../store/useAppStore", () => ({ useAppStore: () => mockState }));
jest.mock("../services/audio", () => ({ speak: jest.fn() }));
jest.mock("../services/uiSoundEvents", () => ({ playUiSound: jest.fn() }));
jest.mock("./useWrongAnswerFeedback", () => ({
  useWrongAnswerFeedback: () => ({ message: "", showWrongAnswer: mockRetry }),
}));
let sound: ReturnType<typeof useSoundDetective>;
let sort: ReturnType<typeof useSorting>;
let pattern: ReturnType<typeof usePatterns>;
let quantity: ReturnType<typeof useQuantities>;
function Harness({
  activity,
}: {
  activity: "sound" | "sort" | "pattern" | "quantity";
}) {
  if (activity === "sound") return <SoundHarness />;
  if (activity === "sort") return <SortHarness />;
  if (activity === "pattern") return <PatternHarness />;
  return <QuantityHarness />;
}
function SoundHarness() {
  sound = useSoundDetective("en");
  return null;
}
function SortHarness() {
  sort = useSorting();
  return null;
}
function PatternHarness() {
  pattern = usePatterns();
  return null;
}
function QuantityHarness() {
  quantity = useQuantities();
  return null;
}

beforeEach(() => {
  jest.clearAllMocks();
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

test.each(["sound", "pattern", "quantity"] as const)(
  "%s requires three correct rounds and grants a single star despite rapid duplicate taps",
  async (activity) => {
    let tree: ReturnType<typeof renderer.create>;
    await renderer.act(async () => {
      tree = renderer.create(<Harness activity={activity} />);
    });
    for (let index = 0; index < 3; index++) {
      const game = () =>
        activity === "sound"
          ? sound
          : activity === "pattern"
            ? pattern
            : quantity;
      expect(game().index).toBe(index);
      const answer = game().round.answerId;
      const choose = (id: string) =>
        activity === "sound"
          ? sound.choose(id)
          : activity === "pattern"
            ? pattern.choose(id)
            : quantity.choose(id as "more" | "less" | "same");
      const wrong = answer === "more" ? "less" : "more";
      await renderer.act(async () => {
        choose(wrong);
      });
      expect(game().answered).toBe(false);
      await renderer.act(async () => {
        choose(answer);
        choose(answer);
        choose(wrong);
      });
      expect(game().answered).toBe(true);
      expect(mockReward).toHaveBeenCalledTimes(index === 2 ? 1 : 0);
      if (index < 2)
        await renderer.act(async () => {
          game().next();
          game().next();
        });
    }
    expect(gameReward(activity)).toBe(mockReward.mock.calls[0][0]);
    const game =
      activity === "sound"
        ? sound
        : activity === "pattern"
          ? pattern
          : quantity;
    expect(game.finished).toBe(true);
    expect(mockRetry).toHaveBeenCalledTimes(3);
    await renderer.act(async () => {
      game.next();
    });
    expect(
      (activity === "sound"
        ? sound
        : activity === "pattern"
          ? pattern
          : quantity
      ).index,
    ).toBe(0);
    await renderer.act(async () => {
      tree.unmount();
    });
  },
);
function gameReward(activity: string) {
  return activity === "sound"
    ? "sound-detective"
    : activity === "pattern"
      ? "sort-pattern"
      : "more-less-same";
}

afterEach(() => jest.useRealTimers());

test("sorting keeps wrong pieces in place, sorts each piece once and rewards only the completed session", async () => {
  jest.useFakeTimers();
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => {
    tree = renderer.create(<Harness activity="sort" />);
  });
  for (let round = 0; round < 3; round++) {
    const total = sort.round.pieces.length;
    for (let piece = 0; piece < total; piece++) {
      expect(sort.pieceIndex).toBe(piece);
      await renderer.act(async () => {
        sort.choose("not-a-bin");
      });
      expect(sort.pieceIndex).toBe(piece);
      const bin = correctSortBin(sort.round, piece)!;
      await renderer.act(async () => {
        sort.choose(bin);
        sort.choose(bin);
      });
      expect(
        Object.values(sort.counts).reduce((sum, value) => sum + value, 0),
      ).toBe(piece + 1);
      await renderer.act(async () => { jest.advanceTimersByTime(650); });
    }
    expect(sort.answered).toBe(true);
    expect(mockReward).toHaveBeenCalledTimes(round === 2 ? 1 : 0);
    if (round < 2)
      await renderer.act(async () => {
        sort.next();
      });
  }
  expect(mockReward).toHaveBeenCalledWith("sort-pattern");
  await renderer.act(async () => {
    tree.unmount();
  });
});
