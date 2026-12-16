import { requiresPremiumActivity } from "../domain/activityAccess";

export type Activity = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  route: string;
  premium?: boolean;
};

// Stable IDs and reward keys keep existing local progress and remote features usable.
const libraryActivities: Activity[] = [
  {
    id: "drawing",
    title: "Draw Friends",
    subtitle: "Draw friends and learn their letters",
    emoji: "🎨",
    color: "#F49CC4",
    route: "/drawing",
  },
  {
    id: "sound-detective",
    title: "Sound Detective",
    subtitle: "Listen for the same starting sound",
    emoji: "🔊",
    color: "#FFF1C7",
    route: "/sound-detective",
  },
  {
    id: "sort-pattern",
    title: "Sort & Pattern",
    subtitle: "Sort pieces and finish patterns",
    emoji: "🧩",
    color: "#E5DDF9",
    route: "/sort-pattern",
  },
  {
    id: "more-less-same",
    title: "More, Less, Same",
    subtitle: "Compare two plates of snacks",
    emoji: "🍎",
    color: "#FFF0D2",
    route: "/more-less-same",
  },
  {
    id: "learn",
    title: "Learn ABC",
    subtitle: "Letters & words",
    emoji: "🔤",
    color: "#FAD35C",
    route: "/learn",
  },
  {
    id: "trace",
    title: "Trace Letters",
    subtitle: "Draw with a finger",
    emoji: "✍️",
    color: "#B39BF2",
    route: "/tracing",
  },
  {
    id: "animals",
    title: "Animal Sounds",
    subtitle: "Meet A to Z animal friends",
    emoji: "🦁",
    color: "#80D8A0",
    route: "/animals",
  },
  {
    id: "find",
    title: "Letter Hunt",
    subtitle: "Listen and tap",
    emoji: "🔎",
    color: "#77CDED",
    route: "/find-letter",
  },
  {
    id: "match",
    title: "Match the Friend",
    subtitle: "Pair letters & animals",
    emoji: "🧩",
    color: "#FFA979",
    route: "/matching",
  },
  {
    id: "colors",
    title: "Colors & Shapes",
    subtitle: "Explore and find colors and shapes",
    emoji: "🎨",
    color: "#F49CC4",
    route: "/colors-shapes",
  },
  {
    id: "counting",
    title: "Numbers",
    subtitle: "Feed friends and count stars",
    emoji: "🍎",
    color: "#FFD17A",
    route: "/counting",
  },
  {
    id: "animal-homes",
    title: "Animal Homes",
    subtitle: "Find where friends live",
    emoji: "🏡",
    color: "#B8E8D1",
    route: "/animal-homes",
  },
  {
    id: "memory",
    title: "Memory Match",
    subtitle: "Find the animal twins",
    emoji: "🃏",
    color: "#D9C6FF",
    route: "/memory",
  },
  {
    id: "celebrate",
    title: "Celebrate with friends",
    subtitle: "Tap for a confetti party!",
    emoji: "🎉",
    color: "#F8B6D3",
    route: "/celebrate",
  },
  {
    id: "teach-lion",
    title: "Teach the Lion!",
    subtitle: "Help Lion and practise first letters",
    emoji: "🦁",
    color: "#DDF4FF",
    route: "/teach-lion",
  },
  {
    id: "story-quest",
    title: "Story Quest",
    subtitle: "Choose a story with your friends",
    emoji: "⭐",
    color: "#E2F2CB",
    route: "/story-quest",
  },
  {
    id: "animal-band",
    title: "Animal Band",
    subtitle: "Make a song with your animal friends.",
    emoji: "🎵",
    color: "#D9F0DE",
    route: "/animal-band",
  },
  {
    id: "letter-bubbles",
    title: "Letter Bubbles",
    subtitle: "Find the matching letter",
    emoji: "🫧",
    color: "#E8E1FF",
    route: "/letter-bubbles",
  },
  {
    id: "find-animal",
    title: "Find the Animal",
    subtitle: "Listen and find an animal friend",
    emoji: "🐾",
    color: "#FFF0C8",
    route: "/find-animal",
  },
  {
    id: "playground",
    title: "Friends Playground",
    subtitle: "Explore with your animal friends",
    emoji: "🦁",
    color: "#D7EBC6",
    route: "/friends-playground",
  },
];

export const activities: Activity[] = libraryActivities.map((activity) => ({
  ...activity,
  premium: requiresPremiumActivity(activity.route),
}));

export const dailyActivity: Activity = {
  id: "adventure",
  title: "Today’s 5-minute adventure",
  subtitle: "A little learning journey for today.",
  emoji: "🌟",
  color: "#FFF1C7",
  route: "/adventure",
};
export const homeActivities = [dailyActivity, ...activities];

export const activityCategories = [
  {
    id: "letters",
    title: "Letters & Sounds",
    subtitle: "Meet, find and match letters",
    emoji: "🔤",
    color: "#FAD35C",
    activityIds: [
      "learn",
      "sound-detective",
      "find",
      "match",
      "teach-lion",
      "letter-bubbles",
    ],
  },
  {
    id: "draw",
    title: "Draw & Trace",
    subtitle: "Draw pictures and trace letters",
    emoji: "✍️",
    color: "#B39BF2",
    activityIds: ["drawing", "trace"],
  },
  {
    id: "numbers",
    title: "Numbers & Thinking",
    subtitle: "Count, match and explore shapes",
    emoji: "🧩",
    color: "#FFD17A",
    activityIds: [
      "counting",
      "sort-pattern",
      "more-less-same",
      "colors",
      "memory",
    ],
  },
  {
    id: "animals",
    title: "Animal World",
    subtitle: "Meet animals and their homes",
    emoji: "🦁",
    color: "#80D8A0",
    activityIds: ["animals", "animal-homes", "find-animal"],
  },
  {
    id: "stories",
    title: "Stories & Feelings",
    subtitle: "Go on a story adventure together",
    emoji: "📚",
    color: "#E2F2CB",
    activityIds: ["story-quest"],
  },
  {
    id: "music",
    title: "Music & Playground",
    subtitle: "Make music, explore and celebrate",
    emoji: "🎵",
    color: "#91C8F7",
    activityIds: ["animal-band", "playground", "celebrate"],
  },
] as const;

export function getActivityCategory(id?: string | string[]) {
  return activityCategories.find((category) => category.id === id);
}

export function getCategoryActivities(id?: string | string[]) {
  const category = getActivityCategory(id);
  return category
    ? category.activityIds.flatMap((id) => {
        const activity = activities.find((item) => item.id === id);
        return activity ? [activity] : [];
      })
    : [];
}

// Old Mini Games links now open the same activities as the category library.
export const legacyGameRoutes: Record<string, string> = {
  "balloon-pop": "/find-letter",
  "animal-match": "/matching",
  "first-letter": "/first-letter",
  "color-pop": "/color-pop",
  "shape-hunt": "/shape-hunt",
  "count-stars": "/count-stars",
  "animal-puzzle": "/find-animal",
  "letter-bubbles": "/letter-bubbles",
};
export function getLegacyGameRoute(id?: string | string[]) {
  return typeof id === "string" &&
    Object.prototype.hasOwnProperty.call(legacyGameRoutes, id)
    ? legacyGameRoutes[id]
    : "/activity-category?category=letters";
}
