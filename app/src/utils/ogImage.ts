import satori from "satori";
import sharp from "sharp";
import config from "@/config";
import { getOgFonts, OG_FONT_FAMILY } from "./ogFonts";

/* Colours mirror the light theme tokens in styles/theme.css. */
const C = {
  background: "#FFFFFF",
  foreground: "#171212",
  muted: "#6B6060",
  border: "#ECE3E2",
  accent: "#C8102E",
  accentForeground: "#FFFFFF",
};

type OgOptions = {
  /** Main heading. */
  title: string;
  /** Small uppercase label top-right, e.g. "Writing". */
  label?: string;
  /** Optional secondary line under the title. */
  description?: string;
  /** Optional byline shown bottom-left (defaults to the site author). */
  byline?: string;
  /** Append a red full stop to the title (used for the site card). */
  accentStop?: boolean;
  /** Show only the monogram top-left, without the name (site card, where the title is the name). */
  hideTopName?: boolean;
};

type Node = {
  type: string;
  props: Record<string, unknown> & { style?: Record<string, unknown> };
};

const el = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown
): Node => ({ type, props: { style, children } });

function monogram(): Node {
  return el(
    "div",
    {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: 72,
      height: 72,
      borderRadius: 18,
      background: C.accent,
      color: C.accentForeground,
      fontSize: 38,
      fontWeight: 700,
      letterSpacing: "-0.06em",
      paddingBottom: 4,
    },
    "bg"
  );
}

function titleSize(title: string): number {
  if (title.length > 80) return 52;
  if (title.length > 48) return 60;
  return 72;
}

export async function renderOgImage({
  title,
  label,
  description,
  byline = config.site.author,
  accentStop = false,
  hideTopName = false,
}: OgOptions): Promise<Response> {
  const hostname = new URL(config.site.url).hostname;

  const titleChildren: unknown = accentStop
    ? [el("span", {}, title), el("span", { color: C.accent }, ".")]
    : title;

  const tree = el(
    "div",
    {
      width: "100%",
      height: "100%",
      display: "flex",
      background: C.background,
      fontFamily: OG_FONT_FAMILY,
      color: C.foreground,
      position: "relative",
    },
    [
      // Thin red "margin line", echoing the hero on the site.
      el("div", {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 56,
        width: 3,
        background: C.accent,
        opacity: 0.85,
      }),
      el(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 80px 56px 104px",
        },
        [
          // Top row: monogram + name, label on the right
          el(
            "div",
            {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            },
            [
              el("div", { display: "flex", alignItems: "center" }, [
                monogram(),
                hideTopName
                  ? el("span", {}, "")
                  : el(
                      "span",
                      {
                        marginLeft: 22,
                        fontSize: 30,
                        fontWeight: 700,
                        letterSpacing: "-0.02em",
                      },
                      config.site.title
                    ),
              ]),
              label
                ? el(
                    "span",
                    {
                      fontSize: 22,
                      color: C.muted,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                    },
                    label
                  )
                : el("span", {}, ""),
            ]
          ),
          // Title block
          el("div", { display: "flex", flexDirection: "column" }, [
            el(
              "div",
              {
                display: "flex",
                flexWrap: "wrap",
                fontSize: titleSize(title),
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                maxHeight: 250,
                overflow: "hidden",
              },
              titleChildren
            ),
            description
              ? el(
                  "div",
                  {
                    display: "flex",
                    marginTop: 20,
                    fontSize: 28,
                    lineHeight: 1.4,
                    color: C.muted,
                    maxHeight: 80,
                    overflow: "hidden",
                  },
                  description
                )
              : el("div", { display: "flex" }, ""),
            el("div", {
              marginTop: 32,
              width: 120,
              height: 6,
              borderRadius: 3,
              background: C.accent,
            }),
          ]),
          // Footer row
          el(
            "div",
            {
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              paddingTop: 22,
              borderTop: `2px solid ${C.border}`,
              fontSize: 24,
              color: C.muted,
              letterSpacing: "0.08em",
            },
            [
              el("span", {}, byline ? `by ${byline}` : ""),
              el("span", { color: C.foreground, fontWeight: 700 }, hostname),
            ]
          ),
        ]
      ),
    ]
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    embedFont: true,
    fonts: await getOgFonts(),
  });

  // Flatten to an opaque RGB PNG: some social crawlers reject images with
  // an alpha channel.
  const pngBuffer = await sharp(Buffer.from(svg))
    .flatten({ background: C.background })
    .png()
    .toBuffer();

  return new Response(new Uint8Array(pngBuffer), {
    headers: { "Content-Type": "image/png" },
  });
}
