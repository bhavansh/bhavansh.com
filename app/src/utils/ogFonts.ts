import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

/** Font family name used inside the satori OG templates. */
export const OG_FONT_FAMILY = "IBM Plex Sans";

type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: "normal";
};

const require = createRequire(import.meta.url);
let cached: Promise<OgFont[]> | undefined;

async function loadWeight(weight: 400 | 700): Promise<OgFont> {
  // satori accepts ttf/otf/woff, not woff2, so read the .woff file directly.
  const pkgDir = path.dirname(
    require.resolve("@fontsource/ibm-plex-sans/package.json")
  );
  const file = path.join(
    pkgDir,
    "files",
    `ibm-plex-sans-latin-${weight}-normal.woff`
  );
  const buf = await readFile(file);
  const data = buf.buffer.slice(
    buf.byteOffset,
    buf.byteOffset + buf.byteLength
  ) as ArrayBuffer;
  return { name: OG_FONT_FAMILY, data, weight, style: "normal" };
}

/** IBM Plex Sans 400 + 700, self-hosted from Fontsource, for satori. */
export function getOgFonts(): Promise<OgFont[]> {
  cached ??= Promise.all([loadWeight(400), loadWeight(700)]);
  return cached;
}
