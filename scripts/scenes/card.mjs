// Project cards: the three scenes and the card frame that holds them.

import { W, C, F, fit, arrow, write } from "../layout.mjs";
import * as K from "../assets/svg-kit.mjs";

/* --------------------------------------------------------------- project card */

export function workArt(which) {
  if (which === "search") {
    const rows = [0, 1, 2, 3, 4]
      .map((i) => {
        const y = 14 + i * 56;
        const hot = i === 2;
        const lines = [
          [16, 8, 208],
          [16, 26, 268],
          [16, 42, 148],
        ]
          .map(
            ([lx, dy, w]) =>
              `<rect x="${lx}" y="${y + dy}" width="${w}" height="3.5" rx="1.75" fill="${hot ? C.ember2 : "#FFFFFF"}" fill-opacity="${hot ? 0.42 : 0.13}"/>`,
          )
          .join("");
        return `<g>
          <rect x="0" y="${y}" width="420" height="42" rx="10" fill="${hot ? "rgba(255,90,31,0.10)" : "rgba(255,255,255,0.028)"}" stroke="${hot ? "rgba(255,90,31,0.45)" : "rgba(255,255,255,0.06)"}" stroke-width="1.2"/>
          ${lines}
          ${hot ? K.centredText(F.mono, "BM25", { x: 344, cy: y + 21, size: 13, tracking: 2, fill: C.ember2 }).markup : ""}
        </g>`;
      })
      .join("\n");
    return `
      <g clip-path="url(#artClipSearch)">
        ${rows}
        <rect x="-40" y="0" width="500" height="64" fill="url(#beam)" class="beam"/>
      </g>
      <g class="scanRing" style="transform-box: view-box; transform-origin: 402px 46px;">
        <circle cx="402" cy="46" r="30" stroke="${C.ember}" stroke-opacity="0.8" stroke-width="2" stroke-dasharray="10 8"/>
        <line x1="424" y1="68" x2="446" y2="92" stroke="${C.ember}" stroke-opacity="0.8" stroke-width="2.5" stroke-linecap="round"/>
      </g>`;
  }

  if (which === "agent") {
    const suppliers = [
      [46, 44],
      [46, 140],
      [46, 236],
    ];
    const ledger = [
      [238, 92],
      [238, 188],
    ];
    const core = [430, 140];
    const nodes = [...suppliers, ...ledger, core];
    const links = [
      [0, 3],
      [1, 3],
      [1, 4],
      [2, 4],
      [3, 5],
      [4, 5],
    ];
    const curves = links
      .map(([a, b], i) => {
        const [x1, y1] = nodes[a];
        const [x2, y2] = nodes[b];
        const mx = (x1 + x2) / 2;
        const d = `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        return `<path d="${d}" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5"/>
          <path d="${d}" pathLength="100" stroke="${i % 2 ? C.gold : C.ember}" stroke-opacity="0.9" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="14 86" class="pulseLine" style="animation-delay:-${i * 0.7}s"/>`;
      })
      .join("\n");
    const docs = suppliers
      .map(
        ([x, y]) => `<g>
          <rect x="${x - 15}" y="${y - 19}" width="30" height="38" rx="4" fill="#070B12" stroke="#9FB2CC" stroke-opacity="0.45" stroke-width="1.5"/>
          <line x1="${x - 8}" y1="${y - 8}" x2="${x + 8}" y2="${y - 8}" stroke="#9FB2CC" stroke-opacity="0.45" stroke-width="1.5"/>
          <line x1="${x - 8}" y1="${y - 1}" x2="${x + 4}" y2="${y - 1}" stroke="#9FB2CC" stroke-opacity="0.28" stroke-width="1.5"/>
          <line x1="${x - 8}" y1="${y + 6}" x2="${x + 8}" y2="${y + 6}" stroke="#9FB2CC" stroke-opacity="0.28" stroke-width="1.5"/>
        </g>`,
      )
      .join("");
    const ledgerNodes = ledger
      .map(
        ([x, y]) => `<g>
          <circle cx="${x}" cy="${y}" r="17" fill="#070B12" stroke="#9FB2CC" stroke-opacity="0.5" stroke-width="1.5"/>
          <line x1="${x - 7}" y1="${y - 4}" x2="${x + 7}" y2="${y - 4}" stroke="${C.gold}" stroke-opacity="0.8" stroke-width="2"/>
          <line x1="${x - 7}" y1="${y + 3}" x2="${x + 3}" y2="${y + 3}" stroke="#9FB2CC" stroke-opacity="0.4" stroke-width="2"/>
        </g>`,
      )
      .join("");
    return `
      <g>
        <rect x="-20" y="-20" width="520" height="320" fill="url(#dots)" opacity="0.55"/>
        ${curves}
        ${docs}
        ${ledgerNodes}
        <g class="hex" style="transform-box: view-box; transform-origin: ${core[0]}px ${core[1]}px;">
          <circle cx="${core[0]}" cy="${core[1]}" r="46" stroke="${C.ember}" stroke-opacity="0.30" stroke-width="1.5" stroke-dasharray="3 9"/>
        </g>
        <circle cx="${core[0]}" cy="${core[1]}" r="30" fill="rgba(255,90,31,0.12)" stroke="${C.ember}" stroke-opacity="0.6" stroke-width="1.5"/>
        ${K.centredText(F.mono, "ITC", { x: core[0], cy: core[1], size: 15, tracking: 1.5, fill: C.ember2, anchor: "middle" }).markup}
        <path d="M${core[0] + 54} ${core[1]} h26 m-9 -8 l9 8 -9 8" stroke="${C.mint}" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
  }

  // portal
  const rows = [0, 1, 2, 3]
    .map((i) => {
      const y = 18 + i * 62;
      return `<g>
        <rect x="26" y="${y}" width="356" height="46" rx="10" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.07)" stroke-width="1.2"/>
        <circle cx="52" cy="${y + 23}" r="6" fill="${C.ember}" fill-opacity="${0.22 + i * 0.16}"/>
        <rect x="72" y="${y + 14}" width="${150 - i * 18}" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.18"/>
        <rect x="72" y="${y + 27}" width="${94 - i * 10}" height="3" rx="1.5" fill="#FFFFFF" fill-opacity="0.09"/>
        <circle cx="352" cy="${y + 23}" r="9" fill="none" stroke="${C.ember}" stroke-opacity="0.35" stroke-width="1.5" class="tick" style="animation-delay:-${i * 0.8}s"/>
        <path d="M348 ${y + 23} l3 3 6 -7" stroke="${C.ember2}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tick" style="animation-delay:-${i * 0.8}s"/>
      </g>`;
    })
    .join("\n");
  return `
    <g>
      <line x1="12" y1="41" x2="12" y2="229" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5"/>
      ${rows}
      <g style="transform-box: view-box; transform-origin: 424px 150px;" class="arcSpin">
        <circle cx="424" cy="150" r="42" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="6"/>
        <circle cx="424" cy="150" r="42" pathLength="100" stroke="${C.ember}" stroke-width="6" stroke-linecap="round" stroke-dasharray="68 32" transform="rotate(-90 424 150)"/>
      </g>
      ${K.centredText(F.display, "68%", { x: 424, cy: 150, size: 22, tracking: 0.5, fill: C.text, anchor: "middle" }).markup}
    </g>`;
}

export function workCard({ index, tag, title, pitch, chips, link, art }) {
  const idx = K.text(F.mono, K.pad2(index), { x: 76, y: 96, size: 22, tracking: 6, fill: C.ember });
  const tagLine = K.text(F.mono, `/ ${tag}`, {
    x: 76 + idx.width + 18,
    y: 96,
    size: 22,
    tracking: 4,
    fill: C.dim,
  });

  const titleSize = fit(F.display, title, 880, 72, 0);
  const pitchSize = fit(F.serif, pitch, 860, 40);
  let cx = 76;
  let chipMarkup = "";
  for (const chipText of chips) {
    const chip = K.chip(chipText, cx, 300, { height: 46, size: 22, padX: 20 });
    chipMarkup += chip.markup;
    cx += chip.width + 12;
  }
  if (cx > 990) throw new Error(`card ${index} chips overflow: ${cx}`);

  const linkText = K.text(F.mono, link, { x: 76, y: 373, size: 21, tracking: 2.6, fill: C.ember2 });
  const viewText = K.text(F.mono, "VIEW REPOSITORY", {
    x: 1502,
    y: 372,
    size: 20,
    tracking: 3,
    fill: C.muted,
    anchor: "end",
  });

  const defs = `
    <linearGradient id="cardBg" x1="0" y1="0" x2="0.8" y2="1">
      ${K.stop("#0A0F18", 1, "0")}
      ${K.stop("#070A11", 1, "1")}
    </linearGradient>
    <linearGradient id="cardEdge" x1="0" y1="0" x2="1" y2="0.6">
      ${K.stop(C.ember, 0.55, "0")}
      ${K.stop("#7B61FF", 0.18, "0.52")}
      ${K.stop(C.ember, 0.10, "1")}
    </linearGradient>
    <radialGradient id="cardGlow">
      ${K.stop(C.ember, 0.16, "0")}
      ${K.stop(C.ember, 0, "0.7")}
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      ${K.stop(C.ember, 0, "0")}
      ${K.stop("#FF7A38", 0.16, "0.5")}
      ${K.stop(C.ember, 0, "1")}
    </linearGradient>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="1.6" cy="1.6" r="1.6" fill="#9FB2CC" fill-opacity="0.16"/>
    </pattern>
    <clipPath id="artClipSearch"><rect x="0" y="0" width="480" height="300" rx="14"/></clipPath>`;

  const css = `
    .beam { animation: beam 5.6s ease-in-out infinite alternate; }
    .scanRing { animation: spin 24s linear infinite; }
    .pulseLine { animation: pulseLine 3.4s linear infinite; }
    .hex { animation: hexPulse 4.2s ease-in-out infinite; }
    .tick { animation: tick 3.2s ease-in-out infinite; }
    .arcSpin { animation: spin 40s linear infinite; }
    @keyframes beam { from { transform: translateY(0); } to { transform: translateY(252px); } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulseLine { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -100; } }
    @keyframes hexPulse { 0%,100% { opacity: 0.65; } 50% { opacity: 1; } }
    @keyframes tick { 0%,100% { opacity: 0.25; } 50% { opacity: 1; } }`;

  write(
    `work-${K.pad2(index)}.svg`,
    K.sheet({
      width: W,
      height: 420,
      title: `${title} — project card`,
      desc: `${tag}. ${pitch}`,
      defs,
      css,
      body: `
      <rect width="${W}" height="420" rx="30" fill="url(#cardBg)"/>
      <ellipse cx="140" cy="210" rx="520" ry="320" fill="url(#cardGlow)"/>
      <rect x="1" y="1" width="${W - 2}" height="418" rx="30" stroke="url(#cardEdge)" stroke-width="2"/>
      <line x1="30" y1="1.5" x2="1000" y2="1.5" stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="1.5"/>

      ${idx.markup}${tagLine.markup}
      ${K.text(F.display, title, { x: 76, y: 188, size: titleSize, tracking: 0.5, fill: C.text }).markup}
      ${K.text(F.serif, pitch, { x: 78, y: 252, size: pitchSize, fill: C.soft }).markup}
      ${chipMarkup}
      ${linkText.markup}
      ${viewText.markup}
      ${arrow(1520, 365, C.ember2, 9)}

      <line x1="1030" y1="64" x2="1030" y2="356" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1.5"/>
      <g transform="translate(1060 60)">${workArt(art)}</g>
    `,
    }),
  );
}
