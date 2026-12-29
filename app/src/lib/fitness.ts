/**
 * fitness.ts
 * Parses content/fitness.md for the home page Fitness section and /fitness.
 *
 * Layout of fitness.md:
 *   frontmatter   title, description and the numbers for the stats block
 *                 (startWeight, startDate, currentWeight, updatedDate, goal,
 *                 routine, pace, bestMetrics); every field but title is optional
 *   story         free Markdown
 *   ## Log        optional "## YYYY-MM-DD · Heading" entries (add-entry)
 *
 * Frontmatter is read with the YAML parser Astro itself uses
 * (parseFrontmatter from @astrojs/markdown-remark) and checked with zod, so a
 * typo fails the build with a clear message instead of rendering "NaN kg".
 */

import {
  createMarkdownProcessor,
  parseFrontmatter,
} from "@astrojs/markdown-remark";
import { z } from "astro/zod";
import { parseNowEntries, type ChangelogEntry } from "@/lib/changelog";

import fitnessRaw from "../../../content/fitness.md?raw";

/** Pace values are "m:ss" strings; a bare number is accepted as minutes. */
const paceValue = z
  .union([z.string(), z.number()])
  .transform(v => String(v).trim());

const metricSchema = z.object({
  label: z.string(),
  value: z.union([z.string(), z.number()]).transform(String),
  date: z.coerce.date().optional(),
});

const frontmatterSchema = z.object({
  title: z.string().default("Fitness"),
  description: z
    .string()
    .default("Tracking habits, changes, and consistency over time."),
  startWeight: z.number().positive().optional(),
  startDate: z.coerce.date().optional(),
  currentWeight: z.number().positive().optional(),
  updatedDate: z.coerce.date().optional(),
  goal: z.string().optional(),
  routine: z
    .array(z.string())
    .nullish()
    .transform(v => v ?? []),
  pace: z
    .object({
      from: paceValue.optional(),
      now: paceValue.optional(),
      target: paceValue.optional(),
    })
    .optional(),
  bestMetrics: z
    .array(metricSchema)
    .nullish()
    .transform(v => v ?? []),
});

export type FitnessData = z.infer<typeof frontmatterSchema>;
export type BestMetric = FitnessData["bestMetrics"][number];

export interface Fitness extends FitnessData {
  /** Rendered story (everything above "## Log"). */
  storyHtml: string;
  /** Entries under "## Log", newest first. */
  log: ChangelogEntry[];
}

let cached: Promise<Fitness> | undefined;

async function parseFitness(): Promise<Fitness> {
  const { frontmatter, content } = parseFrontmatter(fitnessRaw);
  const result = frontmatterSchema.safeParse(frontmatter);
  if (!result.success) {
    const issues = result.error.issues
      .map(i => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid frontmatter in content/fitness.md:\n${issues}`);
  }

  const [story, logPart = ""] = content.split(/^## Log\s*$/m);
  const processor = await createMarkdownProcessor();
  const storyHtml = (await processor.render(story.trim())).code;
  const log = logPart.trim()
    ? await parseNowEntries(logPart.trim(), "fitness.md")
    : [];

  return { ...result.data, storyHtml, log };
}

/** Parsed fitness.md (parsed once per build). */
export function getFitness(): Promise<Fitness> {
  cached ??= parseFitness();
  return cached;
}

/** 97 → "97", 96.45 → "96.5" */
export function formatKg(value: number): string {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(1).replace(/\.0$/, "");
}

/** Kilograms lost between start and current weight, if both are known. */
export function weightLost(f: FitnessData): number | undefined {
  if (f.startWeight === undefined || f.currentWeight === undefined) return;
  return Math.round((f.startWeight - f.currentWeight) * 10) / 10;
}

/** "Enter 2027 in double digits": reached once the weight is below 100 kg. */
export function goalReached(f: FitnessData): boolean {
  return f.currentWeight !== undefined && f.currentWeight < 100;
}

/** "April 2026" */
export function formatMonthLong(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "26 Dec 2026" */
export function formatDayShort(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
