/**
 * manga.ts
 * Everything the /manga page and the Personal preview read.
 *
 *   app/src/data/manga.ts   typed "Top picks" list (see the comment there)
 *   content/manga/          panel images; copy-media.mjs copies them into
 *                           src/assets/_content/manga/ with a millisecond
 *                           timestamp prefix, so sorting file names in
 *                           reverse gives newest first.
 */

export { topPicks, type TopPick } from "@/data/manga";

export interface Panel {
  fileName: string;
  image: ImageMetadata;
}

const images = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/_content/manga/**/*.{jpeg,jpg,png,webp,avif}",
  { eager: true }
);

const panels: Panel[] = Object.entries(images)
  .map(([path, mod]) => ({
    fileName: path.split("/").pop() ?? "",
    image: mod.default,
  }))
  .sort((a, b) => b.fileName.localeCompare(a.fileName));

/** All panels, newest first. */
export function getPanels(): Panel[] {
  return panels;
}

/** File names are timestamps or phone exports, so they make poor alt text. */
export function panelAlt(index: number, total: number): string {
  return `Manga panel ${index + 1} of ${total}`;
}
