/**
 * Fitness data: every number and fact shown on the home page Fitness
 * section, the Personal page preview and /fitness (except the story prose,
 * which stays in content/fitness.md, and the run stats, which come from
 * content/fitness/runs.json).
 *
 * HOW TO UPDATE
 * - New weigh-in: add { month: "YYYY-MM", day, kg } to the END of
 *   `weightLog` (keep it oldest → newest; `day` places the point within
 *   the month on the chart). The weight card, the trend chart, the
 *   "since" line and the journey timeline all read from it. Use
 *   `approx: true` for "around X kg" values; they are drawn hollow.
 * - New month on the journey: add an entry to `timeline` (oldest → newest),
 *   first person, one or two short factual sentences. A month that has a
 *   weightLog point shows that weight automatically. `tone: "high"`
 *   highlights a month, `tone: "low"` marks a hard one.
 * - Pace changed: edit `pace.now` (keep "m:ss" strings, min/km).
 * - Routine or diet changed: edit `routine` / `diet`.
 * - Goal: edit `goal`; set `achieved` when it is done.
 * - Tweets to feature: add { url, text?, date? } to `tweets`. `url` must be
 *   the tweet's x.com link. They render as static cards (no X script).
 * - Run stats (fastest 5K, longest run, ...) are NOT edited here: they live
 *   in content/fitness/runs.json, pulled from the ZeppBridge server up to a
 *   data cutoff (currently 2026-12-29) and committed (see README > Fitness).
 *
 * Only facts the owner has stated go here. Never invent numbers.
 */

export type YearMonth = `${number}-${number}`;

export interface WeightPoint {
  /** "YYYY-MM" */
  month: YearMonth;
  /** Day of the month, if known; places the point within the month. */
  day?: number;
  /** Morning weight in kg. */
  kg: number;
  /** "around X kg" rather than a scale reading; drawn hollow. */
  approx?: boolean;
  note?: string;
}

/** Morning weights, oldest → newest. */
export const weightLog: WeightPoint[] = [
  { month: "2026-04", kg: 113, note: "wake-up call" },
  { month: "2026-06", day: 22, kg: 108.5 },
  { month: "2026-07", day: 11, kg: 105.8 },
  { month: "2026-08", day: 5, kg: 104.7 },
  { month: "2026-08", day: 30, kg: 103.1 },
  { month: "2026-09", day: 27, kg: 102.7 },
  { month: "2026-10", day: 10, kg: 100 },
  { month: "2026-10", day: 31, kg: 98.9 },
  { month: "2026-11", day: 11, kg: 98.2 },
  { month: "2026-12", day: 13, kg: 96 },
  { month: "2026-12", day: 28, kg: 95 },
];

/** Shown under the weight chart. */
export const weightNote =
  "It usually moves between 95 and 97 kg, and creatine adds a little.";

/** Milestones on the way down, without dates. */
export const weightMilestones: { kg: number; note?: string }[] = [
  { kg: 110 },
  { kg: 107 },
  { kg: 105, note: "broke past 105, where I'd been stuck before" },
];

export interface Pace {
  /** min/km, "m:ss" */
  from: string;
  now: string;
  target: string;
  targetWithin: string;
}

export const pace: Pace = {
  from: "9:00",
  now: "6:40",
  target: "6:30",
  targetWithin: "3 months",
};

export const routine = {
  gymDaysPerWeek: 3,
  homeWorkoutDaysPerWeek: 2,
  restDay: "Monday",
  restDayNote: "Rest and travel day",
  /** Home workout days (in Mumbai). */
  homeWorkout: "A Chloe Ting video, then extra home exercises, in Mumbai",
  /** Days at home. */
  homeRun: "6 km run + walk: a 3 km jog, then a 3 km walk, in under an hour",
  officeDays: "1 km walk after lunch and 1 km after snacks, at minimum",
  /** Short lines for compact lists. */
  summary: [
    "Gym 3 days a week",
    "Home workouts 2 days a week",
    "6 km run + walk on home days",
  ],
} as const;

export const goal = {
  text: "Enter 2027 in double digits",
  achieved: true,
  note: "95 kg",
};

export interface TimelineEntry {
  /** First month, "YYYY-MM". */
  start: YearMonth;
  /** Last month for a span such as Jun–Sep. */
  end?: YearMonth;
  text: string;
  /** "high" highlights the month, "low" marks a hard one. */
  tone?: "high" | "low";
}

/** The journey, oldest → newest. */
export const timeline: TimelineEntry[] = [
  {
    start: "2026-04",
    text: "Wake-up call at 113 kg. My term insurance quote doubled only because of my weight.",
  },
  {
    start: "2026-06",
    text: "I made a new friend who told me to be ambitious, and I made a promise I still mean to keep.",
  },
  {
    start: "2026-06",
    end: "2026-09",
    text: "Rainy season. I couldn't run outdoors much.",
  },
  {
    start: "2026-08",
    text: "Happy. New friends and quite a few good memories, but hard on my body.",
    tone: "high",
  },
  {
    start: "2026-09",
    text: "The opposite of August: my body was fine, but my mind was in turmoil.",
    tone: "low",
  },
  {
    start: "2026-10",
    text: "Down to 100 kg on 10 October, and into double digits by the end of the month.",
  },
  {
    start: "2026-11",
    text: "Two weeks of cold and cough hit my runs. I still got down to 98.2 kg.",
  },
  {
    start: "2026-12",
    text: "Annual health checkup came back almost all in range. 95 kg by 28 December: double digits before 2027.",
  },
];

export const diet = {
  supplements: {
    started: "Tata 1mg whey",
    now: "Tata plant protein and Avvatar Essential Protein",
    quote: "Didn't think I'd become a protein bro.",
  },
  fibre:
    "More salads, and isabgol if needed. Don't cut carbs without enough fibre.",
  swap: {
    remove: ["One less chapati", "One less serving of sabji"],
    add: "Salad",
  },
  noCrashDiets:
    "Eat normally. I'm a foodie, and managing my diet was the hardest part.",
};

/** Rendered as "Thanks to {name} {text}". */
export interface Acknowledgement {
  name: string;
  /** Optional link for the name; leave empty when unknown. */
  url?: string;
  text: string;
}

export const acknowledgements: Acknowledgement[] = [
  {
    name: "the developer of ZeppBridge",
    url: "",
    text: "for building a great tool for getting my Amazfit/Zepp data out.",
  },
  {
    name: "ChatGPT and Claude",
    text: "for helping me through it: plans, questions and the late-night doubts.",
  },
];

export interface Tweet {
  /** The tweet's x.com URL. */
  url: string;
  text?: string;
  /** "YYYY-MM-DD" */
  date?: string;
}

export const X_PROFILE_URL = "https://x.com/bhavanshgupta";

/** Workout posts to feature on /fitness. Empty shows a "follow on X" card. */
export const tweets: Tweet[] = [];
