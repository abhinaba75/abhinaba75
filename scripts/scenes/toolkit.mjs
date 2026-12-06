// Toolkit composition.

import { W, C, F, write } from "../layout.mjs";
import * as K from "../assets/svg-kit.mjs";

/* -------------------------------------------------------------------- toolkit */

export function toolkit() {
  const cx = 1300;
  const cy = 258;
  const layers = [
    { n: "01", label: "LANGUAGES", items: ["PYTHON", "TYPESCRIPT", "JAVASCRIPT", "GO"], y: 476 },
    { n: "02", label: "PRODUCT", items: ["REACT", "NODE", "FASTAPI", "TAILWIND"], y: 562 },
    {
      n: "03",
      label: "INFRASTRUCTURE",
      items: ["AWS", "BEDROCK", "CLOUDFLARE", "DOCKER", "SQLITE", "GIT"],
      y: 648,
    },
  ];

  const rows = layers
    .map((layer, li) => {
      let x = 400;
      let chips = "";
      for (const item of layer.items) {
        const chip = K.chip(item, x, layer.y, {
          height: 46,
          size: 20,
          padX: 20,
          fill: li === 0 ? "rgba(255,90,31,0.06)" : "rgba(255,255,255,0.025)",
          stroke: li === 0 ? "rgba(255,90,31,0.30)" : "rgba(255,255,255,0.10)",
          color: li === 0 ? "#FFD9C4" : C.soft,
        });
        chips += chip.markup;
        x += chip.width + 12;
      }
      if (x > 1540) throw new Error(`toolkit row ${layer.label} overflows: ${x}`);
      return `<g>
        <line x1="84" y1="${layer.y - 20}" x2="1516" y2="${layer.y - 20}" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1.5"/>
        ${K.centredText(F.mono, layer.n, { x: 84, cy: layer.y + 23, size: 16, tracking: 2, fill: C.ember }).markup}
        ${K.centredText(F.mono, layer.label, { x: 126, cy: layer.y + 23, size: 18, tracking: 3.4, fill: C.muted }).markup}
        ${chips}
        ${K.centredText(F.mono, K.pad2(layer.items.length), { x: 1516, cy: layer.y + 23, size: 16, tracking: 2, fill: C.dim, anchor: "end" }).markup}
      </g>`;
    })
    .join("\n");

  const ticks = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const long = i % 3 === 0;
    const r1 = long ? 197 : 202;
    return `<line x1="${K.n(cx + Math.cos(a) * r1)}" y1="${K.n(cy + Math.sin(a) * r1)}" x2="${K.n(
      cx + Math.cos(a) * 208,
    )}" y2="${K.n(cy + Math.sin(a) * 208)}" stroke="#9FB2CC" stroke-opacity="${
      long ? 0.5 : 0.25
    }" stroke-width="2" stroke-linecap="round"/>`;
  }).join("");

  write(
    "toolkit.svg",
    K.sheet({
      width: W,
      height: 740,
      title: "The toolkit",
      desc: "Three layers of tools: languages Python, TypeScript, JavaScript and Go; product React, Node, FastAPI and Tailwind; infrastructure AWS, Bedrock, Cloudflare, Docker, SQLite and Git.",
      defs: `
        <linearGradient id="tkBg" x1="0" y1="0" x2="0.8" y2="1">
          ${K.stop("#0A0E16", 1, "0")}
          ${K.stop("#06090F", 1, "1")}
        </linearGradient>
        <linearGradient id="tkEdge" x1="0" y1="0" x2="1" y2="1">
          ${K.stop(C.ember, 0.42, "0")}
          ${K.stop("#7B61FF", 0.16, "0.5")}
          ${K.stop(C.ember, 0.07, "1")}
        </linearGradient>
        <radialGradient id="tkGlow">
          ${K.stop(C.ember, 0.22, "0")}
          ${K.stop("#7B61FF", 0.10, "0.45")}
          ${K.stop("#7B61FF", 0, "0.78")}
        </radialGradient>
        <radialGradient id="tkCore">
          ${K.stop(C.ember, 0.30, "0")}
          ${K.stop(C.ember, 0.06, "0.62")}
          ${K.stop(C.ember, 0, "1")}
        </radialGradient>`,
      css: `
        .tk0 { animation: spin 88s linear infinite; }
        .tk1 { animation: spinRev 64s linear infinite; }
        .tk2 { animation: spin 110s linear infinite; }
        .tkSatA { animation: spin 24s linear infinite; }
        .tkSatB { animation: spinRev 18s linear infinite; }
        .tkCore { animation: breathe 7s ease-in-out infinite; transform-box: view-box; transform-origin: ${cx}px ${cy}px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes spinRev { to { transform: rotate(-360deg); } }
        @keyframes breathe { 0%,100% { opacity: 0.7; } 50% { opacity: 1; } }`,
      body: `
        <rect width="${W}" height="740" rx="32" fill="url(#tkBg)"/>
        <ellipse cx="${cx}" cy="${cy}" rx="520" ry="420" fill="url(#tkGlow)"/>
        <rect x="1" y="1" width="${W - 2}" height="738" rx="32" stroke="url(#tkEdge)" stroke-width="2"/>
        <line x1="30" y1="1.5" x2="1300" y2="1.5" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1.5"/>

        ${K.text(F.mono, "04 / TOOLKIT", { x: 88, y: 132, size: 22, tracking: 6, fill: C.ember2 }).markup}
        ${K.text(F.display, "THE TOOLKIT", { x: 84, y: 246, size: 78, tracking: 1, fill: C.text }).markup}
        ${K.text(F.serif, "The spine is boring on purpose.", { x: 88, y: 322, size: 40, fill: C.soft }).markup}
        ${K.text(F.serif, "The edges are sharp on purpose.", { x: 88, y: 372, size: 40, fill: C.soft }).markup}
        ${K.text(F.mono, "14 TOOLS / 3 LAYERS / ONE OPERATOR", { x: 88, y: 424, size: 18, tracking: 3.6, fill: C.dim }).markup}

        ${ticks}
        <g class="tk0" style="transform-box: view-box; transform-origin: ${cx}px ${cy}px;">
          <circle cx="${cx}" cy="${cy}" r="78" stroke="#A9BCD6" stroke-opacity="0.45" stroke-width="2.5" stroke-dasharray="2 8"/>
        </g>
        <g class="tk1" style="transform-box: view-box; transform-origin: ${cx}px ${cy}px;">
          <circle cx="${cx}" cy="${cy}" r="130" stroke="${C.ember}" stroke-opacity="0.55" stroke-width="2.5" stroke-dasharray="34 26"/>
        </g>
        <g class="tk2" style="transform-box: view-box; transform-origin: ${cx}px ${cy}px;">
          <circle cx="${cx}" cy="${cy}" r="182" stroke="#A9BCD6" stroke-opacity="0.32" stroke-width="2.5" stroke-dasharray="2 10"/>
        </g>
        <g class="tkSatA" style="transform-box: view-box; transform-origin: ${cx}px ${cy}px;">
          <circle cx="${cx}" cy="${cy - 182}" r="4.5" fill="${C.ember}"/>
          <circle cx="${cx}" cy="${cy - 182}" r="10" fill="${C.ember}" opacity="0.16"/>
        </g>
        <g class="tkSatB" style="transform-box: view-box; transform-origin: ${cx}px ${cy}px;">
          <circle cx="${cx + 130}" cy="${cy}" r="3.5" fill="${C.gold}"/>
        </g>
        <circle cx="${cx}" cy="${cy}" r="64" fill="url(#tkCore)" stroke="${C.ember}" stroke-opacity="0.32" stroke-width="1.5" class="tkCore"/>
        ${K.centredText(F.display, "AD", { x: cx, cy: cy - 2, size: 34, tracking: 2, fill: C.text, anchor: "middle" }).markup}

        ${rows}`,
    }),
  );
}
