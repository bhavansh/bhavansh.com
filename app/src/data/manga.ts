/**
 * Manga "Top picks", shown at the top of /manga as an unranked set.
 *
 * How to update:
 *   - Add one object per title. The list is NOT a ranking: the page shows
 *     no numbers, and the order here is only the order they appear in.
 *   - `title` is the official English title. `aka` is an optional
 *     alternative name (for example the title a series is also known by),
 *     shown in a short muted line under the title.
 *   - `author`, `note` (one line, why you'd recommend it), `url` (an
 *     official or reference page) and `status` are optional.
 *   - `status` is "reading" (still following it) or "finished".
 *   - Only list titles the owner has actually named, and only fill the
 *     optional fields with details he has given or that are verified.
 *     While the array is empty the page shows a "coming soon" placeholder.
 *
 * Example:
 *   { title: "Title", aka: "Other name", note: "One line on why." }
 *
 * Panel images are separate: drop them into content/manga/ (see README).
 */

export interface TopPick {
  title: string;
  /** Alternative name, shown as "Also known as ...". */
  aka?: string;
  author?: string;
  note?: string;
  url?: string;
  status?: "reading" | "finished";
}

/** Unranked: the order is not a ranking. */
export const topPicks: TopPick[] = [
  { title: "Solo Farming in the Tower" },
  {
    title: "Return of the Blossoming Blade",
    aka: "Return of the Mount Hua Sect",
  },
  { title: "Chronicles of the Demon Faction" },
  { title: "Chronicles of the Lazy Sovereign" },
  { title: "The Former Supreme" },
  { title: "Administrator Kang Jin Lee" },
  { title: "Return of the First King" },
  { title: "Father, Unrivaled" },
  { title: "The Tale of Cultivation and Demon Extermination" },
  { title: "Nano Machine" },
];
