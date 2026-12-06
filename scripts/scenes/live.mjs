// Live composition.

import { W, C, F, write } from "../layout.mjs";
import * as K from "../assets/svg-kit.mjs";
import { liveProperties } from "../projects.mjs";

/* ------------------------------------------------------------------ live row */

export function liveRow() {
  const cols = liveProperties.map((property, i) => ({ ...property, x: 76 + i * 520 }));

  const col = cols
    .map(
      (c, i) => `<g>
        <line x1="${c.x}" y1="88" x2="${c.x + 420}" y2="88" stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="1.5"/>
        <circle cx="${c.x + 6}" cy="111" r="4" fill="${C.mint}" class="liveDot" style="animation-delay:-${i * 0.5}s"/>
        ${K.text(F.mono, `${c.n} / ${c.tag}`, { x: c.x + 22, y: 118, size: 20, tracking: 3.2, fill: C.dim }).markup}
        ${K.text(F.display, c.name, { x: c.x, y: 208, size: 62, tracking: 1, fill: C.text }).markup}
        ${K.text(F.mono, c.url, { x: c.x, y: 252, size: 21, tracking: 2.2, fill: C.ember2 }).markup}
        <rect x="${c.x}" y="276" width="96" height="26" rx="13" fill="${C.mint}" fill-opacity="0.08" stroke="${C.mint}" stroke-opacity="0.28" stroke-width="1.2"/>
        ${K.centredText(F.mono, "LIVE", { x: c.x + 34, cy: 289, size: 13, tracking: 3.2, fill: C.mint }).markup}
        <circle cx="${c.x + 20}" cy="289" r="3" fill="${C.mint}" class="liveDot" style="animation-delay:-${i * 0.4}s"/>
      </g>`,
    )
    .join("\n");

  write(
    "live.svg",
    K.sheet({
      width: W,
      height: 340,
      title: "Running in production",
      desc: "Three live properties: PAY, a crypto and fiat payment gateway; MAIL, an AI email studio; and SITE, a writer's home. All three marked live.",
      defs: `
        <linearGradient id="liveBg" x1="0" y1="0" x2="1" y2="1">
          ${K.stop("#0A0E16", 1, "0")}
          ${K.stop("#06090F", 1, "1")}
        </linearGradient>
        <linearGradient id="liveEdge" x1="0" y1="0" x2="1" y2="1">
          ${K.stop("#54E6C0", 0.30, "0")}
          ${K.stop(C.ember, 0.28, "0.55")}
          ${K.stop("#54E6C0", 0.06, "1")}
        </linearGradient>
        <radialGradient id="liveGlow">
          ${K.stop("#54E6C0", 0.10, "0")}
          ${K.stop("#54E6C0", 0, "0.75")}
        </radialGradient>`,
      css: `.liveDot { animation: blink 2.4s ease-in-out infinite; }
            @keyframes blink { 0%,100% { opacity: 0.3; } 50% { opacity: 1; } }`,
      body: `
        <rect width="${W}" height="340" rx="30" fill="url(#liveBg)"/>
        <ellipse cx="300" cy="340" rx="620" ry="240" fill="url(#liveGlow)"/>
        <rect x="1" y="1" width="${W - 2}" height="338" rx="30" stroke="url(#liveEdge)" stroke-width="2"/>
        ${col}
        <line x1="556" y1="70" x2="556" y2="270" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1.5"/>
        <line x1="1076" y1="70" x2="1076" y2="270" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1.5"/>`,
    }),
  );
}
