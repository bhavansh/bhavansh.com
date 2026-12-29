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

### 4. Panels (manga panels and quotes)
- **Path:** `content/panels/`
- **Format:** Drop an image (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) into the folder, or run `pnpm add-entry` and pick "Panel", which strips EXIF data and names the file with a timestamp.
- **Order:** Newest first. During the build `copy-media.mjs` prefixes each file with its modified time, so recently added images come first.
- **Page:** `/panels/` (the old `/my-corner-of-fun/` URL redirects there).

### 5. Fitness
- **Path:** `content/fitness.md` (story and log), `content/fitness/` (images, served at `/fitness/<file>`).
- **Stats:** The numbers on the home page Fitness section and at the top of `/fitness/` come from the frontmatter. Update them there:
  ```yaml
  ---
  title: "Fitness"
  description: "Tracking habits, changes, and consistency over time."
  startWeight: 113 # kg
  startDate: 2026-04-01
  currentWeight: 97 # kg
  updatedDate: 2026-12-26
  goal: "Enter 2027 in double digits" # shows "Achieved" once currentWeight is below 100
  routine:
    - "Gym 3 days a week"
  pace: { from: "9:00", now: "7:30", target: "6:30" } # min/km, keep the quotes
  bestMetrics: # leave as [] to show the "coming soon" slot
    - { label: "Longest run", value: "10 km", date: 2027-01-15 } # example
  ---
  ```
  Every field except `title` is optional; a block whose numbers are missing is hidden. A typo (for example a weight that is not a number) fails the build with a message naming the field.
- **Log:** `pnpm add-entry` → "Fitness log" adds a dated entry under a `## Log` heading at the end of the file:
  ```markdown
  ## YYYY-MM-DD · Optional heading
  What you did...
  ```
- **Images:** `pnpm add-entry` → "Fitness image" copies a photo into `content/fitness/` and prints the Markdown to paste.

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

> Note: Media in `content/panels/` and `content/experiments/` is copied to `app/src/assets/_content/` during the build so that Astro can optimize it. Images in `content/fitness/` are copied to `app/public/fitness/` and served as-is.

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
