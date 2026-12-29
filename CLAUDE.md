# bhavansh.com — how to edit this site

This is Bhavansh's personal site. From now on Claude makes most edits, based on his instructions.
Read this file before changing anything.

## Ground rules

- **Never push to or merge into `main` without Bhavansh's explicit yes.** `main` is the production
  branch: Cloudflare Pages deploys every push to it straight to https://bhavansh.com.
- Work on a branch (the redesign was built on `redesign`). Every pushed branch other than `main`
  gets a Cloudflare Pages **preview** at `https://<branch>.bhavansh-com.pages.dev` (for example
  https://redesign.bhavansh-com.pages.dev). Show him the preview and screenshots, then wait for his review.
- Only publish facts he has stated (his messages, his existing pages). Never invent numbers, dates,
  employers, schools, recommendations or tweets. If something is missing, leave an obvious placeholder
  or an empty data slot and ask him.
- Keep it original: no copying of other people's sites, code, text or images. Red and white palette,
  but no third-party logos or brand assets.
- Before committing: `pnpm build`, `pnpm --dir app run lint`, `pnpm --dir app run format:check`
  and `pnpm check-content` must all pass (CI runs lint, format and build).

## Where things live

```
content/                 all content (Markdown, images, JSON); copy-media.mjs copies images into the app at build
  about.md               bio, "## Core Skills", "## Career" entries, "## Education" entries (## YYYY-MM-DD · Role at Company)
  now.md                 dated Now entries, newest first (## YYYY-MM-DD · Heading)
  fitness.md             fitness story prose (frontmatter: title, description only; <!-- ui:... --> markers place UI blocks)
  fitness/runs.json      run bests pulled from ZeppBridge (see "Updating run stats" below)
  fitness/quote.png      image used in the story (served as /fitness/quote.png)
  writings/              blog posts (.md, or folder/index.md with images)
  thoughts/              personal posts; optional `cover:` image in frontmatter
  experiments/<slug>/index.md   projects (shown at /experiments, labelled "Projects")
  manga/                 manga panel images for /manga (newest first by filename)
app/                     Astro app
  src/data/fitness.ts    typed fitness facts: weight log, journey timeline, routine, diet, pace, goal, tweets, thanks
  src/data/manga.ts      `topPicks` for the Manga page (his unranked manhwa picks)
  src/lib/               parsers/loaders: about.ts, changelog.ts (now.md), fitness.ts (validates runs.json), manga.ts
  src/components/        Header, Footer, Logo, ThemeToggle, home/*, fitness/*, personal/*, post/*
  src/pages/             routes (index, about, experiments, writings, thoughts, now, fitness, manga, personal, ...)
  src/styles/theme.css   design tokens (light + dark)
  public/_redirects      Cloudflare redirects for old URLs (/reading, /panels, /my-corner-of-fun)
add-entry                interactive script to scaffold new content (`pnpm add-entry`)
```

## Design rules

- Red and white. Colours only through tokens in `app/src/styles/theme.css` (`bg-surface`, `text-accent`,
  `bg-accent-soft`, `border-border` ...). No hard-coded colours.
- Fonts: IBM Plex Sans (text) and IBM Plex Mono (labels, dates, figures), self-hosted via Fontsource.
- Motifs: mono uppercase section labels with a small red square and a hairline; dates in a left mono
  column with hairline rows; H1s end with a red full stop; cards use `rounded-card` and soft borders.
- **Logo ("bg" red square) is animation only**: a click tilts it and it stays tilted; the next click
  straightens it. It does NOT change the theme.
- **Theme** is switched only by the moon/sun button in the header (`ThemeToggle.astro`, `scripts/theme.ts`).
- No React. Astro components + Tailwind v4 + small vanilla TS scripts that re-bind on `astro:page-load`
  (view transitions are on). Respect `prefers-reduced-motion`. Keep labels, focus styles and contrast.
- Client-side tools (calorie, protein, pace calculators on /fitness) must stay pure JS: no network calls,
  no storage, no tracking.

## Common edits

- New Now update: add `## YYYY-MM-DD · Heading` at the top of `content/now.md`.
- New job/education: add an entry under `## Career` / `## Education` in `content/about.md`.
- New weigh-in, journey month, routine or diet change, tweet to feature: edit `app/src/data/fitness.ts`
  (instructions at the top of that file). Weights are morning weights only.
- New project: `content/experiments/<slug>/index.md` (see README for frontmatter).
- Manga top picks: edit `topPicks` in `app/src/data/manga.ts` (unranked, he asked not to order them; no numbers). New panel: drop the image in `content/manga/`.

## Updating run stats (ZeppBridge)

Current data: **40 runs from 2026-09-19 to 2026-12-29; data cutoff 2026-12-29** (`dataCutoff` in
`content/fitness/runs.json`). Server data before 19 Sep 2026 is patchy, so totals are a minimum.
The numbers are hardcoded in `content/fitness/runs.json` on purpose: nothing on the site is live, and his
fitness server is never exposed to the internet.

### Step 1 — on his server (bhavansh-vpc-vnic), in a Claude Code session there

The server has the ZeppBridge MCP connected (read-only, local; no network port).

1. Read all running activities from ZeppBridge since the previous `dataCutoff` (and older ones if needed
   to recompute all-time bests). Only outdoor runs count.
2. Recompute: fastest 1 km (time, date), fastest 5 km (time, pace, date), longest run (km, time, date),
   best month (YYYY-MM, km, runs), current streak (consecutive weeks with at least one run, ongoing or not),
   total km since 2026-09-19, the run count and the window (first and last run date), the new cutoff (today).
3. **Print** the result as JSON in the exact `runs.json` shape below so Bhavansh can check it.
   **Do not push to GitHub from the server, do not open ports, do not copy raw activity data anywhere.**
   Only the summary leaves the server.

### Step 2 — in a session that has this repo

1. Paste the checked numbers into `content/fitness/runs.json` (on a branch), set `dataCutoff` and
   `generatedAt` to the new date, update `window`, keep `notes` accurate.
2. Update the cutoff mentioned in this file and in README > Fitness.
3. Build, check the preview, and only merge to `main` after Bhavansh says yes.

### runs.json shape (validated by `app/src/lib/fitness.ts`; unknown fields fail the build)

```jsonc
{
  "generatedAt": "2026-12-29T00:00:00+05:30",   // ISO datetime with offset, or null
  "source": "ZeppBridge",
  "dataCutoff": "2026-12-29",                     // YYYY-MM-DD
  "window": { "from": "2026-09-19", "to": "2026-12-29", "runs": 40 },
  "notes": "Server data before 19 Sep 2026 is patchy; totals are a minimum.",
  "fastest1k": { "time": "5:45", "date": "2026-12-27" },                  // pace optional
  "fastest5k": { "time": "35:38", "date": "2026-12-11", "pace": "7:08" },
  "longestRun": { "km": 10.03, "date": "2026-12-21", "time": "1:20:23" },
  "totalKm": { "km": 161.6, "since": "2026-09-19", "minimum": true },
  "biggestMonth": { "month": "2026-12", "km": 90.7, "runs": 19 },
  "streak": { "weeks": 16, "ongoing": true },
  "recentRuns": []                                 // optional [{date, km, time?, pace?}]
}
```

Times are `m:ss`, `mm:ss` or `h:mm:ss`. Any stat can be `null`; the site then shows a dashed
"From my watch soon" placeholder instead of a number.

## Resume

- Source: `resume/resume.tex`. Build with `resume/build.sh`; PDFs land in `resume/out/` (git-ignored).
- The repo is public, so the phone number is never committed. For the copy with a phone number, run `RESUME_PHONE="..." resume/build.sh`; it also writes `resume-with-phone.pdf`. Both copies must stay one page (the script fails otherwise).
- "Docs" links point at the matching posts under bhavansh.com/writings/.
- The site's Résumé button still points at the Google Drive PDF. Don't change it or publish a PDF on the site until Bhavansh says so.
