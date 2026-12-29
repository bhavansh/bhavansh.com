/**
 * about.ts
 * Parses content/about.md into the pieces the home and about pages need.
 *
 * Layout of about.md:
 *   frontmatter (title, description)
 *   bio (free Markdown)
 *   ## Core Skills        "- **Label:** a, b, c" bullets
 *   ## Career             "## YYYY-MM-DD · Role at Company" entries
 *   ## Education          "## YYYY-MM-DD · Degree at School" entries
 *
 * Lines that are only "---" are visual separators and are dropped.
 */

import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { parseNowEntries, type ChangelogEntry } from "@/lib/changelog";

import aboutRaw from "../../../content/about.md?raw";
import nowRaw from "../../../content/now.md?raw";

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface TimelineEntry extends ChangelogEntry {
  /** Text before the last " at " in the heading (or the whole heading). */
  role: string;
  /** Text after the last " at " in the heading, if any. */
  company: string;
}

export interface About {
  title: string;
  description: string;
  /** Rendered bio, without the résumé link line. */
  bioHtml: string;
  /** Résumé URL from the bio's "Resume" link, if present. */
  resumeUrl?: string;
  skills: SkillGroup[];
  career: TimelineEntry[];
  education: TimelineEntry[];
}

const SECTION_RE = /^## (Core Skills|Career|Education)\s*$/;
const RESUME_LINK_RE =
  /^\s*\[[^\]]*resum[eé][^\]]*\]\((https?:\/\/[^\s)]+)\)\s*$/i;

function readFrontmatterValue(fm: string, key: string): string | undefined {
  const m = fm.match(new RegExp(`^${key}:\\s*"(.*?)"\\s*$`, "m"));
  return m?.[1];
}

function splitRoleCompany(heading: string): { role: string; company: string } {
  const idx = heading.lastIndexOf(" at ");
  if (idx === -1) return { role: heading.trim(), company: "" };
  return {
    role: heading.slice(0, idx).trim(),
    company: heading.slice(idx + 4).trim(),
  };
}

async function toTimeline(
  lines: string[],
  file: string
): Promise<TimelineEntry[]> {
  const text = lines.join("\n").trim();
  if (!text) return [];
  const entries = await parseNowEntries(text, file);
  return entries.map(entry => ({
    ...entry,
    ...splitRoleCompany(entry.heading),
  }));
}

let cached: Promise<About> | undefined;

async function parseAbout(): Promise<About> {
  const fmMatch = aboutRaw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const fm = fmMatch?.[1] ?? "";
  const body = fmMatch ? aboutRaw.slice(fmMatch[0].length) : aboutRaw;

  const sections: Record<string, string[]> = {
    top: [],
    "Core Skills": [],
    Career: [],
    Education: [],
  };
  let current = "top";
  for (const line of body.split(/\r?\n/)) {
    if (/^-{3,}\s*$/.test(line)) continue;
    const m = SECTION_RE.exec(line);
    if (m) {
      current = m[1];
      continue;
    }
    sections[current].push(line);
  }

  let resumeUrl: string | undefined;
  const bioLines = sections.top.filter(line => {
    const m = RESUME_LINK_RE.exec(line);
    if (m) {
      resumeUrl ??= m[1];
      return false;
    }
    return true;
  });

  const processor = await createMarkdownProcessor();
  const bioHtml = (await processor.render(bioLines.join("\n").trim())).code;

  const skills: SkillGroup[] = [];
  for (const line of sections["Core Skills"]) {
    const m = /^\s*[-*]\s+\*\*(.+?):?\*\*:?\s*(.*)$/.exec(line);
    if (!m) continue;
    skills.push({
      label: m[1].replace(/:$/, "").trim(),
      // Split on commas that are not inside parentheses: "API Design (REST, GraphQL)"
      items: m[2]
        .split(/,(?![^(]*\))/)
        .map(item => item.trim())
        .filter(Boolean),
    });
  }

  return {
    title: readFrontmatterValue(fm, "title") ?? "About Me",
    description:
      readFrontmatterValue(fm, "description") ??
      "My career, resume, and a bit about me.",
    bioHtml,
    resumeUrl,
    skills,
    career: await toTimeline(sections.Career, "about.md (Career)"),
    education: await toTimeline(sections.Education, "about.md (Education)"),
  };
}

/** Parsed about.md (parsed once per build). */
export function getAbout(): Promise<About> {
  cached ??= parseAbout();
  return cached;
}

let latestNow: Promise<ChangelogEntry | undefined> | undefined;

/** Newest entry of content/now.md, if any. */
export function getLatestNow(): Promise<ChangelogEntry | undefined> {
  latestNow ??= parseNowEntries(nowRaw, "now.md").then(entries => entries[0]);
  return latestNow;
}

/** "Jul 2022" style label used by the ledger timelines. */
export function formatMonthShort(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Date label for each career entry (entries are newest first): the newest
 * runs to "Present", older ones show their start month only, since the end
 * date is not recorded in about.md.
 */
export function careerRange(entries: TimelineEntry[], index: number): string {
  const start = formatMonthShort(entries[index].date);
  return index === 0 ? `${start} — Present` : start;
}

/** Strip Markdown to plain text and cut it to about `max` characters. */
export function excerpt(markdown: string, max = 180): string {
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`#>~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:!?—-]+$/, "")}…`;
}

/** Fallback when about.md has no résumé link. */
export const RESUME_URL =
  "https://drive.google.com/file/d/1To9h4AdAoV8XvEqtKeKRVt8IdHI3cqUU/view";

/** schema.org Person for the site owner (used on home and about). */
export function personSchema({
  siteUrl,
  imageUrl,
  sameAs,
}: {
  siteUrl: string;
  imageUrl: string;
  sameAs: string[];
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}#person`,
    name: "Bhavansh Gupta",
    url: siteUrl,
    image: imageUrl,
    jobTitle: "Software Engineer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressCountry: "IN",
    },
    sameAs,
  };
}
