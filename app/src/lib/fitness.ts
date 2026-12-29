/**
 * fitness.ts
 * Everything the Fitness section, the Personal preview and /fitness read.
 *
 * Three sources:
 *   app/src/data/fitness.ts      typed facts: weights, pace, routine, diet,
 *                                journey timeline, tweets, thanks
 *   content/fitness/runs.json    run stats pulled from the owner's ZeppBridge
 *                                server up to a cutoff (validated with zod)
 *   content/fitness.md           title/description frontmatter, the story
 *                                (Markdown, split by `<!-- ui:name -->`
 *                                markers into prose and UI blocks) and an
 *                                optional "## Log"
 *
 * A malformed runs.json or fitness.md fails the build with a message naming
 * the file and field, instead of rendering "NaN" or "undefined".
 */

import {
  createMarkdownProcessor,
  parseFrontmatter,
} from "@astrojs/markdown-remark";
import { z } from "astro/zod";
import { parseNowEntries, type ChangelogEntry } from "@/lib/changelog";
import { weightLog, type WeightPoint, type YearMonth } from "@/data/fitness";

import fitnessRaw from "../../../content/fitness.md?raw";

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map(i => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("\n");
}

// ---------------------------------------------------------------------------
// runs.json
//
// Current data cutoff: 2026-12-29 (40 runs, 2026-09-19 to 2026-12-29, pulled
// once from the owner's ZeppBridge server and committed by hand; the site never
// talks to that server). Server data before 2026-09-19 is patchy, so totalKm
// is flagged as a minimum. JSON cannot hold comments, which is why the cutoff
// also lives in the file as `dataCutoff`: update both when you pull new data.
// ---------------------------------------------------------------------------

/** Optional at build time: a missing file just means "no stats yet". */
const runsFiles = import.meta.glob<unknown>(
  "../../../content/fitness/runs.json",
  { eager: true, import: "default" }
);

const isoDay = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'expected a date as "YYYY-MM-DD"');
const isoMonth = z
  .string()
  .regex(/^\d{4}-\d{2}$/, 'expected a month as "YYYY-MM"');
const duration = z
  .string()
  .regex(
    /^(\d+:)?\d{1,2}:\d{2}$/,
    'expected a time as "m:ss", "mm:ss" or "h:mm:ss"'
  );
const km = z.number().positive();

const timedEffort = z.strictObject({
  time: duration,
  date: isoDay,
  /** Average pace per km, "m:ss". */
  pace: duration.optional(),
});

const runsSchema = z.strictObject({
  generatedAt: z.iso.datetime({ offset: true }).nullable(),
  source: z.string().default("ZeppBridge"),
  /** Last day of data included ("YYYY-MM-DD"). */
  dataCutoff: isoDay.nullable(),
  /** The runs the stats were computed from. */
  window: z
    .strictObject({
      from: isoDay,
      to: isoDay,
      runs: z.number().int().nonnegative(),
    })
    .nullable(),
  notes: z.string().nullable(),
  fastest1k: timedEffort.nullable(),
  fastest5k: timedEffort.nullable(),
  longestRun: z
    .strictObject({ km, date: isoDay, time: duration.optional() })
    .nullable(),
  totalKm: z
    .strictObject({
      km: z.number().nonnegative(),
      since: isoDay,
      /** true when older data is missing, so the real total is higher. */
      minimum: z.boolean(),
    })
    .nullable(),
  biggestMonth: z
    .strictObject({
      month: isoMonth,
      km,
      runs: z.number().int().positive().optional(),
    })
    .nullable(),
  streak: z
    .strictObject({
      /** Consecutive calendar weeks with at least one run. */
      weeks: z.number().int().nonnegative(),
      /** Still running as of dataCutoff. */
      ongoing: z.boolean(),
    })
    .nullable(),
  recentRuns: z
    .array(
      z.strictObject({
        date: isoDay,
        km,
        time: duration.optional(),
        pace: duration.optional(),
      })
    )
    .default([]),
});

export type Runs = z.infer<typeof runsSchema>;

const EMPTY_RUNS: Runs = {
  generatedAt: null,
  source: "ZeppBridge",
  dataCutoff: null,
  window: null,
  notes: null,
  fastest1k: null,
  fastest5k: null,
  longestRun: null,
  totalKm: null,
  biggestMonth: null,
  streak: null,
  recentRuns: [],
};

function loadRuns(): Runs {
  const raw = Object.values(runsFiles)[0];
  if (raw === undefined) return EMPTY_RUNS;
  const result = runsSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `Invalid content/fitness/runs.json (see README > Fitness for the schema):\n${formatIssues(result.error)}`
    );
  }
  return result.data;
}

let runsCache: Runs | undefined;

/** Run stats from content/fitness/runs.json (all null until pulled). */
export function getRuns(): Runs {
  runsCache ??= loadRuns();
  return runsCache;
}

export interface RunTile {
  key: string;
  label: string;
  /** Display value; undefined while the stat is not known yet. */
  value?: string;
  unit?: string;
  /** Extra figure after the value, e.g. "7:08/km" or "1:20:23". */
  extra?: string;
  /** Sub-line, e.g. the date of the effort. */
  detail?: string;
  /** Machine-readable date for <time> around the detail. */
  datetime?: string;
}

/** The six run-stat tiles, in display order. */
export function getRunTiles(runs: Runs = getRuns()): RunTile[] {
  const { fastest1k, fastest5k, longestRun, biggestMonth, streak, totalKm } =
    runs;
  return [
    {
      key: "fastest1k",
      label: "Fastest 1K",
      value: fastest1k?.time,
      extra: fastest1k?.pace && `${fastest1k.pace}/km`,
      detail: fastest1k ? formatDay(fastest1k.date) : undefined,
      datetime: fastest1k?.date,
    },
    {
      key: "fastest5k",
      label: "Fastest 5K",
      value: fastest5k?.time,
      extra: fastest5k?.pace && `${fastest5k.pace}/km`,
      detail: fastest5k ? formatDay(fastest5k.date) : undefined,
      datetime: fastest5k?.date,
    },
    {
      key: "longestRun",
      label: "Longest run",
      value: longestRun ? formatKm(longestRun.km, 2) : undefined,
      unit: "km",
      extra: longestRun?.time,
      detail: longestRun ? formatDay(longestRun.date) : undefined,
      datetime: longestRun?.date,
    },
    {
      key: "biggestMonth",
      label: "Best month",
      value: biggestMonth ? formatKm(biggestMonth.km) : undefined,
      unit: "km",
      extra:
        biggestMonth?.runs !== undefined
          ? `${biggestMonth.runs} ${biggestMonth.runs === 1 ? "run" : "runs"}`
          : undefined,
      detail: biggestMonth
        ? formatYearMonth(biggestMonth.month as YearMonth)
        : undefined,
      datetime: biggestMonth?.month,
    },
    {
      key: "streak",
      label: "Streak",
      value: streak ? String(streak.weeks) : undefined,
      unit: streak?.weeks === 1 ? "week" : "weeks",
      detail: streak
        ? streak.ongoing
          ? "in a row · ongoing"
          : "in a row"
        : undefined,
    },
    {
      key: "totalKm",
      label: "Distance",
      value: totalKm
        ? `${formatKm(totalKm.km)}${totalKm.minimum ? "+" : ""}`
        : undefined,
      unit: "km",
      detail: totalKm
        ? `since ${formatMonthYearOfDay(totalKm.since)}`
        : undefined,
      datetime: totalKm?.since,
    },
  ];
}

/**
 * One-line provenance for the tiles, e.g.
 * "From my watch via ZeppBridge · 40 runs, 19 Sep – 29 Dec 2026 · data as of
 * 29 Dec 2026". Undefined while no data has been pulled.
 */
export function getRunsProvenance(runs: Runs = getRuns()): string | undefined {
  if (!runs.window && !runs.dataCutoff) return undefined;
  const parts = [`From my watch via ${runs.source}`];
  if (runs.window) {
    const { from, to, runs: count } = runs.window;
    parts.push(
      `${count} ${count === 1 ? "run" : "runs"}, ${formatDayRange(from, to)}`
    );
  }
  if (runs.dataCutoff) parts.push(`data as of ${formatDay(runs.dataCutoff)}`);
  return parts.join(" · ");
}

// ---------------------------------------------------------------------------
// Weight helpers (data in app/src/data/fitness.ts)
// ---------------------------------------------------------------------------

export interface WeightSummary {
  start: WeightPoint;
  current: WeightPoint;
  /** kg lost from start to current (rounded to 0.1). */
  lost: number;
  points: WeightPoint[];
}

export function getWeightSummary(): WeightSummary | undefined {
  if (weightLog.length === 0) return undefined;
  const start = weightLog[0];
  const current = weightLog[weightLog.length - 1];
  return {
    start,
    current,
    lost: Math.round((start.kg - current.kg) * 10) / 10,
    points: weightLog,
  };
}

/** Last weight recorded in a given month, if any. */
export function weightForMonth(month: YearMonth): WeightPoint | undefined {
  return weightLog.findLast(p => p.month === month);
}

// ---------------------------------------------------------------------------
// fitness.md (title, description, story, log)
// ---------------------------------------------------------------------------

const FRONTMATTER_KEYS = ["title", "description"];

const frontmatterSchema = z.object({
  title: z.string().default("Fitness"),
  description: z
    .string()
    .default("Tracking habits, changes, and consistency over time."),
});

/**
 * UI blocks the story can place with a marker line such as
 * `<!-- ui:journey -->` in content/fitness.md. Blocks without a marker are
 * appended after the story in this order.
 */
export const STORY_BLOCKS = [
  "journey",
  "plate",
  "week",
  "tools",
  "x",
  "thanks",
] as const;
export type StoryBlock = (typeof STORY_BLOCKS)[number];

export type StorySegment =
  { kind: "prose"; html: string } | { kind: "block"; name: StoryBlock };

export interface Fitness {
  title: string;
  description: string;
  /** Story (everything above "## Log") as prose chunks and UI blocks. */
  story: StorySegment[];
  /** Entries under "## Log", newest first. */
  log: ChangelogEntry[];
}

let cached: Promise<Fitness> | undefined;

async function parseFitness(): Promise<Fitness> {
  const { frontmatter, content } = parseFrontmatter(fitnessRaw);
  const extra = Object.keys(frontmatter ?? {}).filter(
    key => !FRONTMATTER_KEYS.includes(key)
  );
  if (extra.length > 0) {
    throw new Error(
      `content/fitness.md frontmatter only takes title and description (found: ${extra.join(", ")}). ` +
        "Numbers live in app/src/data/fitness.ts; run stats in content/fitness/runs.json."
    );
  }
  const result = frontmatterSchema.safeParse(frontmatter ?? {});
  if (!result.success) {
    throw new Error(
      `Invalid frontmatter in content/fitness.md:\n${formatIssues(result.error)}`
    );
  }

  const [storyMd, logPart = ""] = content.split(/^## Log\s*$/m);
  const processor = await createMarkdownProcessor();

  // Split on `<!-- ui:name -->` marker lines; odd indexes are block names.
  const parts = storyMd.split(/^<!--[ \t]*ui:([a-z-]+)[ \t]*-->[ \t]*$/m);
  const story: StorySegment[] = [];
  const placed = new Set<StoryBlock>();
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      const name = parts[i] as StoryBlock;
      if (!STORY_BLOCKS.includes(name)) {
        throw new Error(
          `content/fitness.md: unknown block marker "ui:${parts[i]}". Use one of: ${STORY_BLOCKS.join(", ")}.`
        );
      }
      if (placed.has(name)) continue;
      placed.add(name);
      story.push({ kind: "block", name });
    } else if (parts[i].trim()) {
      story.push({
        kind: "prose",
        html: (await processor.render(parts[i].trim())).code,
      });
    }
  }
  for (const name of STORY_BLOCKS) {
    if (!placed.has(name)) story.push({ kind: "block", name });
  }

  const log = logPart.trim()
    ? await parseNowEntries(logPart.trim(), "fitness.md")
    : [];

  return { ...result.data, story, log };
}

/** Parsed fitness.md (parsed once per build). */
export function getFitness(): Promise<Fitness> {
  cached ??= parseFitness();
  return cached;
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

/** 97 → "97", 96.45 → "96.5" */
export function formatKg(value: number): string {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(1).replace(/\.0$/, "");
}

/** 12 → "12", 12.34 → "12.3", 1234.5 → "1,234.5"; digits=2: 10.03 → "10.03" */
export function formatKm(value: number, digits = 1): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: digits });
}

function ymToDate(month: YearMonth): Date {
  return new Date(`${month}-01T00:00:00Z`);
}

/** "2026-04" → "Apr 2026"; with `long` → "April 2026" */
export function formatYearMonth(month: YearMonth, long = false): string {
  return ymToDate(month).toLocaleDateString("en-US", {
    month: long ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "2026-04" → "Apr" */
export function formatMonthOnly(month: YearMonth): string {
  return ymToDate(month).toLocaleDateString("en-US", {
    month: "short",
    timeZone: "UTC",
  });
}

/** "2026-12-26" → "26 Dec 2026" */
export function formatDay(day: string): string {
  return formatDayShort(new Date(`${day}T00:00:00Z`));
}

/** en-GB writes September as "Sept"; use three letters like every other month. */
const threeLetterMonth = (text: string) => text.replace("Sept", "Sep");

/** "26 Dec 2026" */
export function formatDayShort(date: Date): string {
  return threeLetterMonth(
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
  );
}

/** "2026-09-19" → "Sep 2026" */
export function formatMonthYearOfDay(day: string): string {
  return formatYearMonth(day.slice(0, 7) as YearMonth);
}

/** ("2026-09-19", "2026-12-29") → "19 Sep – 29 Dec 2026" (year once if shared) */
export function formatDayRange(from: string, to: string): string {
  const a = new Date(`${from}T00:00:00Z`);
  const b = new Date(`${to}T00:00:00Z`);
  if (a.getUTCFullYear() !== b.getUTCFullYear()) {
    return `${formatDayShort(a)} – ${formatDayShort(b)}`;
  }
  const head = threeLetterMonth(
    a.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
  );
  return `${head} – ${formatDayShort(b)}`;
}
