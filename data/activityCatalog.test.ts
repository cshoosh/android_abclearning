import {
  activities,
  activityCategories,
  dailyActivity,
  getActivityCategory,
  getCategoryActivities,
  getLegacyGameRoute,
  homeActivities,
  legacyGameRoutes,
} from "./activityCatalog";
import { parseFeaturedActivityIds } from "../services/firebase/featuredActivitiesConfig.shared";
import { activityRoutes } from "../services/analytics/catalog";

test("Draw & Trace offers free drawing alongside letter tracing", () => {
  expect(getCategoryActivities('draw').map(activity => activity.route)).toEqual(['/drawing', '/tracing']);
  expect(activities.find(activity => activity.id === 'drawing')).not.toHaveProperty('premium', true);
  expect(activityRoutes['/drawing']).toBe('drawing');
});

test("the six categories cover every library activity exactly once", () => {
  expect(activityCategories.map((category) => category.title)).toEqual([
    "Letters & Sounds",
    "Draw & Trace",
    "Numbers & Thinking",
    "Animal World",
    "Stories & Feelings",
    "Music & Playground",
  ]);
  const ids = activityCategories.flatMap((category) => [
    ...category.activityIds,
  ]);
  expect(new Set(ids).size).toBe(ids.length);
  expect([...ids].sort()).toEqual(
    activities.map((activity) => activity.id).sort(),
  );
  for (const category of activityCategories) {
    expect(getCategoryActivities(category.id)).toHaveLength(
      category.activityIds.length,
    );
  }
  expect(ids).not.toContain(dailyActivity.id);
  expect(ids).not.toContain("stickers");
  expect(ids).not.toContain("games");
});

test("legacy mini-games resolve to canonical learning families and reject unknown parameters", () => {
  expect(getLegacyGameRoute("animal-match")).toBe("/matching");
  expect(getLegacyGameRoute("balloon-pop")).toBe("/find-letter");
  expect(getLegacyGameRoute("animal-puzzle")).toBe("/find-animal");
  for (const route of Object.values(legacyGameRoutes))
    expect(activityRoutes[route]).toBeDefined();
  for (const invalid of [
    undefined,
    "constructor",
    "__proto__",
    "https://example.com",
    ["balloon-pop"],
  ]) {
    expect(getLegacyGameRoute(invalid)).toBe(
      "/activity-category?category=letters",
    );
  }
  expect(getActivityCategory("unknown")).toBeUndefined();
  expect(getCategoryActivities("unknown")).toEqual([]);
});

test("premium library activities retain free starter families", () => {
  expect(
    activities
      .filter((activity) => activity.premium)
      .map((activity) => activity.id)
      .sort(),
  ).toEqual(["animal-homes", "find-animal", "letter-bubbles", "memory", "sort-pattern", "sound-detective"]);
  expect(activities.find((activity) => activity.id === "find")?.route).toBe(
    "/find-letter",
  );
  expect(activities.find((activity) => activity.id === "match")?.route).toBe(
    "/matching",
  );
  expect(activities.find((activity) => activity.id === "counting")?.route).toBe(
    "/counting",
  );
});

test("featured configuration migrates story-maker and only returns available activities", () => {
  const ids = parseFeaturedActivityIds(
    '["story-maker", "story-quest", "games", "unknown"]',
  );
  expect(ids.filter((id) => id === "story-quest")).toHaveLength(1);
  expect(ids).not.toContain("games");
  const available = new Set(homeActivities.map((activity) => activity.id));
  for (const raw of ["[]", "invalid", "null"]) {
    expect(parseFeaturedActivityIds(raw)).toHaveLength(5);
    expect(parseFeaturedActivityIds(raw).every((id) => available.has(id))).toBe(
      true,
    );
  }
});

test("featured carousel always starts with Playground and excludes Learn ABC, including cached remote lists", () => {
  for (const raw of [
    "invalid",
    "null",
    "[]",
    '["learn", "adventure", "teach-lion", "story-quest", "animal-band"]',
    '["story-maker", "playground", "learn", "playground", "sound-detective"]',
  ]) {
    const ids = parseFeaturedActivityIds(raw);
    expect(ids[0]).toBe("playground");
    expect(ids).not.toContain("learn");
    expect(ids).toHaveLength(5);
    expect(new Set(ids).size).toBe(5);
  }
  expect(
    parseFeaturedActivityIds('["story-maker", "sound-detective", "learn"]'),
  ).toEqual([
    "playground",
    "story-quest",
    "sound-detective",
    "adventure",
    "teach-lion",
  ]);
});
