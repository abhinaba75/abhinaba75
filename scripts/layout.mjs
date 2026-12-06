// Shared canvas, palette and helpers for the scene modules in ./scenes.
//
// Everything here is pure: a scene hands copy and geometry in, and gets SVG
// markup back. Nothing reads the clock or the network, so every run of
// scripts/generate-assets.mjs writes byte-identical files.

import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as K from "./assets/svg-kit.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = path.join(ROOT, "assets");
export const W = 1600;

/* ------------------------------------------------------------------ palette */

export const C = {
  text: "#F4F7FB",
  soft: "#C6D1E0",
  muted: "#8B98AC",
  dim: "#74818F",
  ember: "#FF5A1F",
  ember2: "#FF8A4C",
  gold: "#FFC46B",
  violet: "#7B61FF",
  mint: "#54E6C0",
};

export const F = {
  display: "display",
  serif: "serif",
  mono: "mono",
};

/* ------------------------------------------------------------------- helpers */

export function fit(key, str, target, size, tracking = 0) {
  let s = size;
  while (K.measure(key, str, s, tracking) > target && s > 6) s -= 0.5;
  return s;
}

/** Chain text runs left to right. items: [{ key, str, size, fill, tracking, gap }] */
export function runLine(items, x, y, { gap = 18 } = {}) {
  let cursor = x;
  let markup = "";
  for (const item of items) {
    const t = K.text(item.key || F.mono, item.str, {
      x: cursor,
      y,
      size: item.size || 22,
      tracking: item.tracking ?? 3.2,
      fill: item.fill || C.text,
    });
    markup += t.markup;
    cursor += t.width + (item.gap ?? gap);
  }
  return { markup, width: cursor - x - gap };
}

export function arrow(x, y, color = C.muted, s = 10) {
  return `<path d="M${x} ${y} h${s * 1.9} M${x + s * 1.1} ${y - s * 0.7} l${s * 0.8} ${s * 0.7} -${s * 0.8} ${s * 0.7}" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function diamond(cx, cy, r, fill, opacity = 1) {
  return `<path d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z" fill="${fill}" opacity="${opacity}"/>`;
}

export function write(name, svg) {
  writeFileSync(path.join(OUT, name), svg);
  const kb = (Buffer.byteLength(svg) / 1024).toFixed(1);
  console.log(`  ${name.padEnd(16)} ${kb.padStart(6)} KB`);
}
