/**
 * Manga "Top picks", shown at the top of /manga as a ranked list.
 *
 * How to update:
 *   - Add one object per title, in rank order (the first entry is #1).
 *   - `title` is required. `author`, `note` (one line, why you'd recommend
 *     it), `url` (an official or reference page) and `status` are optional.
 *   - `status` is "reading" (still following it) or "finished".
 *   - Only list titles the owner has actually named. While the array is
 *     empty the page shows a "coming soon" placeholder instead.
 *
 * Example:
 *   { title: "Title", author: "Author", note: "One line on why.", status: "finished" }
 *
 * Panel images are separate: drop them into content/manga/ (see README).
 */

export interface TopPick {
  title: string;
  author?: string;
  note?: string;
  url?: string;
  status?: "reading" | "finished";
}

export const topPicks: TopPick[] = [];
