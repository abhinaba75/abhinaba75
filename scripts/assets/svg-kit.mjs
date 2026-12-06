// Small SVG toolkit used by scripts/generate-assets.mjs.
//
// The whole point of this file is typography that cannot drift: every string is
// converted to vector outlines with the real font metrics, so the artwork looks
// identical on macOS, Windows, Linux and every browser. Nothing here ships to
// the README by itself — the generator writes the finished SVGs into /assets.

import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FONT_DIR = path.join(HERE, "fonts");

const FONT_FILES = {
  display: "Anton-Regular.ttf",
  serif: "InstrumentSerif-Italic.ttf",
  serifRoman: "InstrumentSerif-Regular.ttf",
  mono: "DMMono-Regular.ttf",
  monoMedium: "DMMono-Medium.ttf",
};

const cache = new Map();

export function font(key) {
  if (cache.has(key)) return cache.get(key);
  const file = FONT_FILES[key];
  if (!file) throw new Error(`unknown font "${key}"`);
  const full = path.join(FONT_DIR, file);
  if (!existsSync(full)) {
    throw new Error(
      `missing font ${file}. Run \`bash scripts/fetch-fonts.sh\` once to download the OFL fonts.`,
    );
  }
  const loaded = opentype.loadSync(full);
  cache.set(key, loaded);
  return loaded;
}

/** Cap height as a fraction of the em, used to optically centre uppercase text. */
export function capRatio(key) {
  const f = font(key);
  const os2 = f.tables?.os2;
  if (os2?.sCapHeight) return os2.sCapHeight / f.unitsPerEm;
  return 0.7;
}

export function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function n(value) {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/** Lay out glyphs with optional tracking; returns positions and total advance. */
function layout(key, str, size, tracking) {
  const f = font(key);
  const scale = size / f.unitsPerEm;
  let x = 0;
  let prev = null;
  const glyphs = [];
  for (const ch of str) {
    const glyph = f.charToGlyph(ch);
    if (prev && f.getKerningValue) {
      x += f.getKerningValue(prev, glyph) * scale;
    }
    glyphs.push({ glyph, x });
    x += glyph.advanceWidth * scale + tracking;
    prev = glyph;
  }
  return { glyphs, width: Math.max(0, x - tracking), size, dx: 0 };
}

/** Width of a string in user units, without emitting anything. */
export function measure(key, str, size, tracking = 0) {
  return layout(key, str, size, tracking).width;
}

/** Vector outline of a string: raw path data plus its laid-out metrics. */
export function outline(key, str, opts = {}) {
  const { x = 0, y = 0, size = 24, tracking = 0, anchor = "start" } = opts;
  const laid = layout(key, str, size, tracking);
  let ox = x;
  if (anchor === "middle") ox -= laid.width / 2;
  if (anchor === "end") ox -= laid.width;
  // Big display type does not need sub-pixel digits; small labels do.
  const precision = size >= 24 ? 0 : 1;
  const d = laid.glyphs
    .map(({ glyph, x: gx }) => glyph.getPath(ox + gx, y, size).toPathData(precision))
    .filter(Boolean)
    .join(" ");
  return { d, width: laid.width, x: ox };
}

/**
 * Text as a single filled <path>. Returns { markup, width } so callers can lay
 * out multi-colour runs (like key/value pairs) by chaining the advance.
 */
export function text(key, str, opts = {}) {
  const { fill = "#fff", opacity, extra = "", className } = opts;
  const { d, width } = outline(key, str, opts);
  const attrs = [
    `d="${d}"`,
    `fill="${fill}"`,
    opacity === undefined ? "" : `opacity="${n(opacity)}"`,
    className ? `class="${className}"` : "",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
  return { markup: `<path ${attrs}/>`, width };
}

/** Uppercase label in the mono face, with the tracking the whole design uses. */
export function label(str, opts = {}) {
  return text(opts.font || "mono", str, { tracking: 3.2, size: 22, ...opts });
}

/** Uppercase text centred vertically on a given line box. */
export function centredText(key, str, opts = {}) {
  const { cy = 0, size = 24, ...rest } = opts;
  return text(key, str, { ...rest, size, y: cy + (capRatio(key) * size) / 2 });
}

/** A pill/chip. Returns markup and total width so rows can be chained. */
export function chip(str, x, y, opts = {}) {
  const {
    height = 44,
    padX = 20,
    size = 21,
    tracking = 2.6,
    fill = "rgba(255,255,255,0.035)",
    stroke = "rgba(255,255,255,0.13)",
    color = "#B9C6D8",
    radius = 22,
    fontKey = "mono",
  } = opts;
  const w = measure(fontKey, str, size, tracking) + padX * 2;
  const body =
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(height)}" rx="${n(
      radius,
    )}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>` +
    centredText(fontKey, str, {
      x: x + padX,
      cy: y + height / 2,
      size,
      tracking,
      fill: color,
    }).markup;
  return { markup: body, width: w };
}

/** Stop helper for gradients. */
export function stop(color, opacity = 1, offset) {
  return `<stop offset="${offset}" stop-color="${color}" stop-opacity="${n(opacity)}"/>`;
}

/** Document shell with accessible title/description and a reduced-motion guard. */
export function sheet({ width, height, title, desc, defs = "", css = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-labelledby="t d">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>
  <defs>
${defs}
  </defs>
  <style>
    @media (prefers-reduced-motion: reduce) {
      * { animation: none !important; }
    }
${css}
  </style>
${body}
</svg>
`;
}

/** Two-digit index. */
export function pad2(value) {
  return String(value).padStart(2, "0");
}
