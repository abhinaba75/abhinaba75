// Footer composition.

import { W, C, F, write } from "../layout.mjs";
import * as K from "../assets/svg-kit.mjs";

/* --------------------------------------------------------------------- footer */

export function footer() {
  const bars = Array.from({ length: 22 }, (_, i) => {
    const h = 18 + Math.round(Math.abs(Math.sin(i * 1.7)) * 74);
    const x = 900 + i * 28;
    return `<rect x="${x}" y="${244 - h / 2}" width="10" height="${h}" rx="5" fill="${i % 4 === 0 ? C.ember : "#FFFFFF"}" fill-opacity="${i % 4 === 0 ? 0.9 : 0.28}" class="bar" style="animation-delay:-${(i * 0.13).toFixed(2)}s"/>`;
  }).join("\n");

  write(
    "footer.svg",
    K.sheet({
      width: W,
      height: 440,
      title: "Sign off",
      desc: "Let's build the thing. An animated signal waveform, the handle E075, Asansol India, 2026, and the note that the page is hand-built.",
      defs: `
        <linearGradient id="footBg" x1="0" y1="0" x2="0.8" y2="1">
          ${K.stop("#05070C", 1, "0")}
          ${K.stop("#090D15", 1, "0.6")}
          ${K.stop("#04060A", 1, "1")}
        </linearGradient>
        <radialGradient id="footGlow">
          ${K.stop(C.ember, 0.34, "0")}
          ${K.stop(C.ember, 0.08, "0.45")}
          ${K.stop(C.ember, 0, "0.78")}
        </radialGradient>
        <linearGradient id="footEdge" x1="0" y1="0" x2="1" y2="1">
          ${K.stop(C.ember, 0.5, "0")}
          ${K.stop("#7B61FF", 0.14, "0.55")}
          ${K.stop(C.ember, 0.08, "1")}
        </linearGradient>`,
      css: `
        .bar { animation: bar 2.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes bar { 0%,100% { transform: scaleY(0.42); } 50% { transform: scaleY(1); } }`,
      body: `
        <rect width="${W}" height="440" rx="32" fill="url(#footBg)"/>
        <ellipse cx="800" cy="470" rx="820" ry="260" fill="url(#footGlow)"/>
        <rect x="1" y="1" width="${W - 2}" height="438" rx="32" stroke="url(#footEdge)" stroke-width="2"/>
        <line x1="30" y1="1.5" x2="1570" y2="1.5" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1.5"/>

        ${K.text(F.mono, "END OF TRANSMISSION", { x: 84, y: 106, size: 20, tracking: 5.4, fill: C.dim }).markup}
        ${K.text(F.display, "LET'S BUILD", { x: 80, y: 218, size: 96, tracking: 1, fill: C.text }).markup}
        ${K.text(F.display, "THE THING.", { x: 80, y: 312, size: 96, tracking: 1, fill: C.ember2 }).markup}

        ${bars}
        ${K.text(F.mono, "AVAILABLE FOR COLLABORATION", { x: 1200, y: 344, size: 18, tracking: 4, fill: C.muted, anchor: "middle" }).markup}

        <line x1="84" y1="368" x2="1516" y2="368" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1.5"/>
        ${K.text(F.mono, "E075 / ASANSOL, INDIA / 2026", { x: 84, y: 406, size: 20, tracking: 3.2, fill: C.dim }).markup}
        ${K.text(F.mono, "HAND-BUILT. NO TEMPLATES.", { x: 1516, y: 406, size: 20, tracking: 3.2, fill: C.ember2, anchor: "end" }).markup}`,
    }),
  );
}
