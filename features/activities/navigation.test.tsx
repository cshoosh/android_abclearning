import BalloonPopRedirect from "../../app/balloon-pop";
import type { ReactElement } from "react";
import ActivityCategoryScreen from "./ActivityCategoryScreen";
import { ActivityModes } from "./ActivityModes";
import { PracticeScreen } from "./PracticeScreen";
import GamesRedirect from "../../app/games";
import StoryMakerRedirect from "../../app/story-maker";

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockSelect = jest.fn();
let mockParams: { category?: string; game?: string } = {};
const mockState = {
  premium: false,
  hydrated: true,
  purchaseStatusChecked: true,
  language: "en",
};
jest.mock("expo-router", () => ({
  useLocalSearchParams: () => mockParams,
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    replace: (...args: unknown[]) => mockReplace(...args),
  },
  Redirect: "Redirect",
}));
jest.mock("../../store/useAppStore", () => ({
  useAppStore: (select?: (state: typeof mockState) => unknown) =>
    select ? select(mockState) : mockState,
}));
jest.mock("../../components/ui", () => ({
  ActivityTile: "Tile",
  Header: "Header",
  Screen: "Screen",
  Pill: "Pill",
}));
jest.mock("../../components/AppText", () => ({ Text: "Text" }));
jest.mock("../../components/LaunchSplash", () => ({ LaunchSplash: "Splash" }));
jest.mock("./MiniGamePlay", () => ({ MiniGamePlay: "Quiz" }));
jest.mock("../../services/analytics", () => ({
  activityAnalytics: {
    selectActivity: (...args: unknown[]) => mockSelect(...args),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
  Object.assign(mockState, {
    premium: false,
    hydrated: true,
    purchaseStatusChecked: true,
    language: "en",
  });
});

test("category cards open canonical activities, including the direct premium guard", () => {
  mockParams = { category: "animals" };
  const tree = ActivityCategoryScreen();
  const cards = tree.props.children[2].props.children as ReactElement<{
    locked: boolean;
    onPress(): void;
  }>[];
  expect(cards.map((card) => card.props.locked)).toEqual([false, true, true]);
  cards[2].props.onPress();
  expect(mockPush).toHaveBeenCalledWith("/find-animal");
  expect(mockSelect).toHaveBeenCalledWith("/find-animal", "home_grid");
  const direct = PracticeScreen({
    gameId: "animal-puzzle",
    title: "Find the Animal",
    route: "/find-animal",
  });
  expect(direct.props.href).toBe("/parent-gate?next=premium");
});

test.each(["animal-puzzle", "letter-bubbles", "first-letter", "shape-hunt", "count-stars"] as const)(
  "direct %s waits for purchase restoration and respects premium",
  (gameId) => {
    const props = { gameId, title: "Letter Bubbles", route: "/letter-bubbles" };
    mockState.purchaseStatusChecked = false;
    expect(PracticeScreen(props).type).toBe("Splash");
    mockState.premium = true;
    expect(PracticeScreen(props).props.children[2].props.gameId).toBe(gameId);
    mockState.hydrated = false;
    expect(PracticeScreen(props).type).toBe("Splash");
  },
);

test("switching family modes replaces the current screen instead of building a back-stack loop", () => {
  const modes = ActivityModes({ group: "numbers", route: "/counting" }).props
    .children;
  expect(modes[0].props.active).toBe(true);
  expect(modes[0].props.onPress).toBeUndefined();
  modes[1].props.onPress();
  expect(mockReplace).toHaveBeenCalledWith("/count-stars");
});

test("old routes and invalid categories redirect safely", () => {
  mockParams = { game: "animal-match" };
  expect(GamesRedirect().props.href).toBe("/matching");
  expect(StoryMakerRedirect().props.href).toBe("/story-quest");
  expect(BalloonPopRedirect().props.href).toBe("/find-letter");
  mockParams = { game: "balloon-pop" };
  expect(GamesRedirect().props.href).toBe("/find-letter");
  mockParams = { category: "invalid" };
  expect(ActivityCategoryScreen().props.href).toBe("/play");
});
