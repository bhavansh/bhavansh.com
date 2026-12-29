# bhavansh.com

This repository contains the source code and content for bhavansh.com, a personal site built on top of AstroPaper.

## Repository Layout

- `content/` — All site content (Markdown and images). **This is the primary directory you edit to add new content.**
- `app/` — The Astro application code (AstroPaper scaffold).
- `add-entry` — Interactive CLI script to scaffold new content entries.

## Quick Start

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Start the development server:
   ```bash
   pnpm dev
   ```

3. Build for production:
   ```bash
   pnpm build
   ```

## How to Add Content

The site is designed so you only need to interact with the `content/` folder. No JSON files are used.

You can use the interactive script to generate new content boilerplate automatically:
```bash
pnpm add-entry
# or
./add-entry
```

Alternatively, here is the manual guide for each section:

### 1. Writing (Blog Posts)
- **Path:** `content/writings/`
- **Format:** Add a `.md` or `.mdx` file.
- **Frontmatter:**
  ```yaml
  ---
  title: "Your Post Title"
  pubDatetime: 2026-10-09T00:00:00Z
  description: "A short description of the post."
  tags:
    - "setup"
    - "productivity"
  ---
  ```

### 2. Experiments
- **Path:** `content/experiments/`
- **Format:** Create a new subfolder (e.g., `content/experiments/my-project/`). Inside it, add an `index.md`.
- **Frontmatter:**
  ```yaml
  ---
  title: "My Project"
  description: "A short tagline."
  status: "In Progress" # or "Completed"
  github: "https://github.com/..."
  demo: "https://demo.com/..."
  ---
  ```
- **Images:** Add a `cover.png` or `cover.jpg` in the same subfolder to display on the project card.

### 3. Now Log
- **Path:** `content/now.md`
- **Format:** Append new entries at the top of the file.
- **Syntax:**
  ```markdown
  ## YYYY-MM-DD · Optional heading
  What you're currently focused on...
  ```

### 4. Manga (top picks and panels)
- **Page:** `/manga/`. The old `/panels/` and `/my-corner-of-fun/` URLs redirect there (`app/public/_redirects`).
- **Top picks:** `app/src/data/manga.ts` exports `topPicks`, a typed, unranked list (`{ title, aka?, author?, note?, url?, status?: "reading" | "finished" }`). It is not a ranking: the page shows the picks as an unnumbered grid under "Manhwa I'd recommend", in no particular order. `aka` is an alternative name shown under the title. While it is empty the page shows "My top picks are coming soon." Only list titles you have actually named.
- **Panels path:** `content/manga/`
- **Panels format:** Drop an image (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) into the folder, or run `pnpm add-entry` and pick "Manga panel", which strips EXIF data and names the file with a timestamp.
- **Order:** Newest first. During the build `copy-media.mjs` prefixes each file with its modified time, so recently added images come first.

### 5. Fitness
The home page Fitness section, the Personal preview and `/fitness/` read from three places:

- **`app/src/data/fitness.ts`** — typed facts: `weightLog` (morning weights by month; `approx: true` for "around X kg"), `weightMilestones`, `pace`, `routine`, `goal`, the month-by-month `timeline`, `diet`, `acknowledgements` and `tweets`. The comment at the top of the file explains how to update each part. Only facts you have stated go here; a type error fails `pnpm build`.
- **`content/fitness.md`** — frontmatter with only `title` and `description`, then the story in Markdown. Marker lines place the page's UI blocks between story sections:
  ```markdown
  <!-- ui:journey -->   month-by-month timeline
  <!-- ui:plate -->     "On my plate" (diet)
  <!-- ui:week -->      weekly routine
  <!-- ui:tools -->     calorie, protein and pace calculators
  <!-- ui:x -->         "From X" (tweets)
  <!-- ui:thanks -->    thanks
  ```
  Blocks without a marker are shown after the story in that order. Any other frontmatter field or an unknown marker fails the build and `pnpm check-content`.
- **`content/fitness/runs.json`** — run stats from the watch, pulled from the ZeppBridge server and committed as a static file. The site never contacts that server; the numbers are hardcoded at build time. **Current data cutoff: 2026-12-29** (40 runs, 19 Sep – 29 Dec 2026; server data before 19 Sep 2026 is patchy, so the distance total is a minimum). Each stat is `null` until known; a `null` tile shows "From my watch soon". Schema:
  ```jsonc
  {
    "generatedAt": "2026-12-29T00:00:00+05:30", // or null; ISO 8601 date-time with offset
    "source": "ZeppBridge",
    "dataCutoff": "2026-12-29",   // or null; last day of data included
    "window": { "from": "2026-09-19", "to": "2026-12-29", "runs": 40 }, // or null; runs the stats cover
    "notes": "Server data before 19 Sep 2026 is patchy; totals are a minimum.", // or null
    "fastest1k": { "time": "5:45", "date": "2026-12-27" },                     // or null; optional "pace": "m:ss"
    "fastest5k": { "time": "35:38", "date": "2026-12-11", "pace": "7:08" },    // or null; time "m:ss" | "mm:ss" | "h:mm:ss"
    "longestRun": { "km": 10.03, "date": "2026-12-21", "time": "1:20:23" },    // or null; "time" optional
    "totalKm": { "km": 161.6, "since": "2026-09-19", "minimum": true },        // or null; minimum: true shows "161.6+"
    "biggestMonth": { "month": "2026-12", "km": 90.7, "runs": 19 },            // or null; "runs" optional
    "streak": { "weeks": 16, "ongoing": true },   // or null; consecutive weeks with at least one run
    "recentRuns": []              // optional: [{ "date": "YYYY-MM-DD", "km": 6, "time": "45:10", "pace": "7:32" }]
  }
  ```
  No other fields are allowed. The build validates the file with zod (`app/src/lib/fitness.ts`) and fails with a message naming the field if it is malformed; `pnpm check-content` runs a quicker check. If the file is missing, every tile shows the placeholder. When you pull newer data, update `dataCutoff`, `window`, `generatedAt` and the stats together, and the cutoff note at the top of the runs.json section in `app/src/lib/fitness.ts`. The line under the tiles ("From my watch via ZeppBridge · 40 runs, … · data as of …") is built from `source`, `window` and `dataCutoff`.
- **Log:** `pnpm add-entry` → "Fitness log" adds a dated entry under a `## Log` heading at the end of `content/fitness.md`:
  ```markdown
  ## YYYY-MM-DD · Optional heading
  What you did...
  ```
- **Images and video:** `pnpm add-entry` → "Fitness image" copies a photo into `content/fitness/` (served at `/fitness/<file>`) and prints the Markdown to paste. Wrap a YouTube embed in `<div class="video-embed">…</div>` so it scales at 16:9; put a single image in `<figure class="story-figure">…</figure>` to get the card frame.

### 6. Thoughts
- **Path:** `content/thoughts/`
- **Format:** A `.md` file, or a folder with an `index.md` when the post has images next to it. Same frontmatter as Writing.
- **Cover (optional):** In a folder post, add `cover: ./1.jpeg` to show a thumbnail of that image on the Thoughts list and the Personal page.

### 7. About Page, Career & Education
- **Path:** `content/about.md`
- **Format:** 
  - The top section contains your general bio and "Core Skills".
  - The bottom section under `## Career` renders as a visual timeline.
  - Add new career entries at the top of the `## Career` section using the format:
    ```markdown
    ## YYYY-MM-DD · Job Title at Company Name
    Description of your responsibilities and achievements.
    ```
  - Education entries under `## Education` use the same format with the graduation date (`## YYYY-MM-DD · Degree at College`); only the year is shown, as "Graduated YYYY".

---

> Note: Media in `content/manga/` and `content/experiments/` is copied to `app/src/assets/_content/` during the build so that Astro can optimize it. Images in `content/fitness/` are copied to `app/public/fitness/` and served as-is.

## Quality Checks

Run the validation checks to verify schemas and URLs:

```bash
pnpm check-content
```

Run Astro's type checks:

```bash
pnpm --dir app exec astro check
```

## Deployment

The project is configured to deploy easily on Cloudflare Pages.

- **Build command:** `pnpm build`
- **Output directory:** `app/dist` (or `dist` if running from within `app/`)
- **Root directory:** `app`
