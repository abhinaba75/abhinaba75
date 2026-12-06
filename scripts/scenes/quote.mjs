// Quote composition.

import { W, C, F, write } from "../layout.mjs";
import * as K from "../assets/svg-kit.mjs";

/* ---------------------------------------------------------------------- quote */

export function quote() {
  const size = 88;
  const line1 = "I debug code at 2AM";
  const line2A = "and write poetry at ";
  const line2B = "3AM.";
  const x = 210;
  const y1 = 236;
  const y2 = 348;

  const w2A = K.measure(F.serif, line2A, size);
  const underline = K.measure(F.serif, line2B, size);
  const sigWidth = K.measure(F.mono, "ABHINABA DAS", 20, 4.4);

  write(
    "quote.svg",
    K.sheet({
      width: W,
      height: 470,
      title: "A line from the operator",
      desc: "I debug code at 2AM and write poetry at 3AM. Signed Abhinaba Das, Veer Gatha 5.0 Super 100.",
      defs: `
        <linearGradient id="quoteBg" x1="0" y1="0" x2="1" y2="1">
          ${K.stop("#0A0D14", 1, "0")}
          ${K.stop("#06080D", 1, "1")}
        </linearGradient>
        <radialGradient id="quoteGlow">
          ${K.stop(C.ember, 0.20, "0")}
          ${K.stop(C.ember, 0, "0.72")}
        </radialGradient>
        <linearGradient id="quoteEdge" x1="0" y1="0" x2="1" y2="1">
          ${K.stop("#FFC46B", 0.30, "0")}
          ${K.stop(C.ember, 0.10, "1")}
        </linearGradient>
        <linearGradient id="lineDraw" x1="0" y1="0" x2="1" y2="0">
          ${K.stop(C.ember, 1, "0")}
          ${K.stop("#FFC46B", 1, "1")}
        </linearGradient>`,
      css: `
        .draw { stroke-dasharray: ${K.n(underline)} 2000; stroke-dashoffset: ${K.n(underline)}; animation: draw 3.2s ease-out 1.4s forwards, glint 6s ease-in-out 4.6s infinite; }
        .mark { animation: float 12s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .clockSec { animation: tickStep 60s steps(60) infinite; }
        @keyframes tickStep { to { transform: rotate(360deg); } }
        .speck { animation: drift 16s ease-in-out infinite; }
        @keyframes draw { to { stroke-dashoffset: 0; } }
        @keyframes glint { 0%,100% { opacity: 0.85; } 50% { opacity: 1; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes drift { 0%,100% { transform: translate(0,0); opacity: 0.35; } 50% { transform: translate(10px,-16px); opacity: 0.7; } }`,
      body: `
        <rect width="${W}" height="470" rx="32" fill="url(#quoteBg)"/>
        <ellipse cx="240" cy="470" rx="620" ry="300" fill="url(#quoteGlow)"/>
        <rect x="1" y="1" width="${W - 2}" height="468" rx="32" stroke="url(#quoteEdge)" stroke-width="2"/>

        ${K.text(F.serif, "“", { x: 92, y: 232, size: 260, fill: C.ember, opacity: 0.14, className: "mark" }).markup}
        <g opacity="0.9">
          <circle cx="1320" cy="216" r="104" stroke="#A9BCD6" stroke-opacity="0.30" stroke-width="2"/>
          <circle cx="1320" cy="216" r="98" stroke="#A9BCD6" stroke-opacity="0.12" stroke-width="1.5"/>
          ${Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r1 = i % 3 === 0 ? 84 : 92;
            return `<line x1="${K.n(1320 + Math.cos(a) * r1)}" y1="${K.n(216 + Math.sin(a) * r1)}" x2="${K.n(1320 + Math.cos(a) * 99)}" y2="${K.n(216 + Math.sin(a) * 99)}" stroke="#A9BCD6" stroke-opacity="${i % 3 === 0 ? 0.65 : 0.34}" stroke-width="2" stroke-linecap="round"/>`;
          }).join("")}
          <line x1="1320" y1="216" x2="1320" y2="146" stroke="${C.ember}" stroke-opacity="0.95" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="1320" y1="216" x2="1372" y2="216" stroke="#C6D1E0" stroke-opacity="0.7" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="1320" cy="216" r="5" fill="${C.ember}"/>
          <g class="clockSec" style="transform-box: view-box; transform-origin: 1320px 216px;">
            <line x1="1320" y1="234" x2="1320" y2="132" stroke="${C.gold}" stroke-opacity="0.8" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </g>

        ${K.text(F.serif, line1, { x, y: y1, size, fill: C.text }).markup}
        ${K.text(F.serif, line2A, { x, y: y2, size, fill: C.text }).markup}
        ${K.text(F.serif, line2B, { x: x + w2A, y: y2, size, fill: C.ember2 }).markup}
        <line x1="${K.n(x + w2A)}" y1="${y2 + 16}" x2="${K.n(x + w2A + underline)}" y2="${y2 + 16}" stroke="${C.ember}" stroke-opacity="0.9" stroke-width="3" stroke-linecap="round" class="draw"/>

        ${K.text(F.mono, "ABHINABA DAS", { x, y: 420, size: 20, tracking: 4.4, fill: C.text }).markup}
        ${K.text(F.mono, "/ VEER GATHA 5.0 / SUPER 100", { x: x + sigWidth + 26, y: 420, size: 20, tracking: 3.6, fill: C.dim }).markup}

        <circle cx="1330" cy="176" r="3" fill="${C.gold}" class="speck"/>
        <circle cx="1462" cy="300" r="2" fill="${C.ember}" class="speck" style="animation-delay:-4s"/>
        <circle cx="1240" cy="360" r="2.5" fill="${C.violet}" class="speck" style="animation-delay:-8s"/>
        <circle cx="1500" cy="120" r="2" fill="${C.mint}" class="speck" style="animation-delay:-2s"/>`,
    }),
  );
}
