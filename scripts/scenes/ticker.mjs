// Ticker composition.

import { W, C, F, diamond, write } from "../layout.mjs";
import * as K from "../assets/svg-kit.mjs";

/* -------------------------------------------------------------------- ticker */

export function ticker() {
  const items = [
    "SEARCH ENGINES",
    "PAYMENT RAILS",
    "AI AGENTS",
    "OPEN SOURCE",
    "POETRY",
    "SHIPPING FROM ASANSOL",
    "E075",
    "BUILD IN PUBLIC",
  ];
  const size = 44;
  const tracking = 2;
  let cursor = 0;
  let parts = "";
  for (const item of items) {
    const t = K.text(F.display, item, { x: cursor, y: 82, size, tracking, fill: "#150A04" });
    parts += t.markup;
    cursor += t.width + 46;
    parts += diamond(cursor - 23, 66, 7, "#150A04", 0.42);
  }
  const seqWidth = cursor + 46;

  write(
    "ticker.svg",
    K.sheet({
      width: W,
      height: 132,
      title: "Disciplines ticker",
      desc: "An ember band scrolling the words search engines, payment rails, AI agents, open source, poetry, shipping from Asansol, E075, build in public.",
      defs: `
        <linearGradient id="band" x1="0" y1="0" x2="1" y2="0.4">
          ${K.stop("#FF6A24", 1, "0")}
          ${K.stop(C.ember, 1, "0.5")}
          ${K.stop("#FF8A4C", 1, "1")}
        </linearGradient>
        <linearGradient id="edgeFadeGrad" x1="0" y1="0" x2="1" y2="0">
          ${K.stop("#000000", 1, "0")}
          ${K.stop("#FFFFFF", 1, "0.13")}
          ${K.stop("#FFFFFF", 1, "0.87")}
          ${K.stop("#000000", 1, "1")}
        </linearGradient>
        <mask id="edgeFade"><rect width="${W}" height="132" fill="url(#edgeFadeGrad)"/></mask>`,
      css: `
        .track { animation: slide ${Math.round(seqWidth / 62)}s linear infinite; }
        @keyframes slide { from { transform: translateX(0); } to { transform: translateX(-${K.n(seqWidth)}px); } }`,
      body: `
        <rect width="${W}" height="132" fill="url(#band)"/>
        <g mask="url(#edgeFade)">
          <g class="track">
            <g>${parts}</g>
            <g transform="translate(${K.n(seqWidth)} 0)">${parts}</g>
          </g>
        </g>`,
    }),
  );
}
