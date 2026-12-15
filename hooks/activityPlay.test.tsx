import React from "react";
import { useLetterHunt } from "./useLetterHunt";
import { usePracticeGame } from "./usePracticeGame";
import type { MiniGameId } from "../domain/miniGames";

const renderer = require("react-test-renderer");
const mockReward = jest.fn();
const mockState = {
  hydrated: true,
  premium: false,
  voice: false,
  language: "en" as "en" | "ur",
  reward: mockReward,
};
jest.mock("../store/useAppStore", () => ({ useAppStore: () => mockState }));
jest.mock("../services/audio", () => ({ speak: jest.fn() }));
jest.mock("../services/uiSoundEvents", () => ({ playUiSound: jest.fn() }));
jest.mock("./useWrongAnswerFeedback", () => ({
  useWrongAnswerFeedback: () => ({ message: "", showWrongAnswer: jest.fn() }),
}));
let hunt: ReturnType<typeof useLetterHunt>;
let practice: ReturnType<typeof usePracticeGame>;
function Hunt() {
  hunt = useLetterHunt();
  return null;
}
function Practice({ id }: { id: MiniGameId }) {
  practice = usePracticeGame(id);
  return null;
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.assign(mockState, { hydrated: true, premium: false, language: "en" });
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

test.each([false, true])(
  "Letter Hunt keeps free content access and awards once per round, premium=%s",
  async (premium) => {
    mockState.premium = premium;
    jest.spyOn(Math, "random").mockReturnValue(0.99);
    let tree: ReturnType<typeof renderer.create>;
    await renderer.act(async () => {
      tree = renderer.create(<Hunt />);
    });
    expect(hunt.target.upper).toBe(premium ? "Z" : "F");
    const target = hunt.target;
    const wrong = hunt.options.find((option) => option.upper !== target.upper)!;
    await renderer.act(async () => {
      hunt.answer(wrong);
    });
    expect(mockReward).not.toHaveBeenCalled();
    await renderer.act(async () => {
      hunt.answer(target);
      hunt.answer(target);
    });
    expect(mockReward).toHaveBeenCalledTimes(1);
    expect(mockReward).toHaveBeenCalledWith("find-letter", target.upper);
    await renderer.act(async () => {
      hunt.advance();
    });
    expect(hunt.target.upper).not.toBe(target.upper);
    await renderer.act(async () => {
      hunt.answer(hunt.target);
    });
    expect(mockReward).toHaveBeenCalledTimes(2);
    await renderer.act(async () => {
      tree.unmount();
    });
    jest.restoreAllMocks();
  },
);

test("Letter Hunt rebuilds choices when the learning alphabet changes", async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => {
    tree = renderer.create(<Hunt />);
  });
  mockState.language = "ur";
  await renderer.act(async () => {
    tree.update(<Hunt />);
  });
  expect(hunt.options.every((option) => !/[A-Z]/.test(option.upper))).toBe(
    true,
  );
  expect(hunt.prompt).not.toContain("Can you find");
  await renderer.act(async () => {
    tree.unmount();
  });
});

test.each([
  "first-letter",
  "color-pop",
  "shape-hunt",
  "count-stars",
  "animal-puzzle",
  "letter-bubbles",
] as const)(
  "%s preserves its historical reward key and ignores repeated taps/callbacks",
  async (id) => {
    let tree: ReturnType<typeof renderer.create>;
    await renderer.act(async () => {
      tree = renderer.create(<Practice id={id} />);
    });
    const answer = practice.round.options.find(
      (option) => option.id === practice.round.answerId,
    )!;
    await renderer.act(async () => {
      practice.answer(answer);
      practice.answer(answer);
    });
    if (id === "letter-bubbles") {
      expect(mockReward).not.toHaveBeenCalled();
      await renderer.act(async () => {
        practice.finishAnimation(false);
        practice.finishAnimation(false);
      });
    }
    expect(mockReward).toHaveBeenCalledTimes(1);
    expect(mockReward).toHaveBeenCalledWith(
      practice.game.title,
      practice.round.targetId,
    );
    const previous = practice.round.targetId;
    await renderer.act(async () => {
      practice.advance();
    });
    expect(practice.round.targetId).not.toBe(previous);
    expect(practice.done).toBe(false);
    await renderer.act(async () => {
      tree.unmount();
    });
  },
);
