// Generates every SVG in /assets from code.
//
//   node scripts/generate-assets.mjs
//
// The artwork is deliberately self-hosted: no third-party stat cards, no remote
// images, no tracking pixels. Each SVG is a small, self-contained animation that
// GitHub can serve through its image proxy, and every string is converted to
// outlines so the typography is identical on every machine.

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as K from "./assets/svg-kit.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "assets");
const W = 1600;

/* ------------------------------------------------------------------ palette */

const C = {
  ink: "#04060A",
  panel: "#080C13",
  panelDeep: "#06090F",
  text: "#F4F7FB",
  soft: "#C6D1E0",
  muted: "#8B98AC",
  dim: "#5B6678",
  ember: "#FF5A1F",
  ember2: "#FF8A4C",
  gold: "#FFC46B",
  violet: "#7B61FF",
  mint: "#54E6C0",
  hair: "rgba(255,255,255,0.10)",
};

const F = {
  display: "display",
  serif: "serif",
  serifRoman: "serifRoman",
  mono: "mono",
  monoMed: "monoMedium",
};

/* ------------------------------------------------------------------- helpers */

function fit(key, str, target, size, tracking = 0) {
  let s = size;
  while (K.measure(key, str, s, tracking) > target && s > 6) s -= 0.5;
  return s;
}

/** Chain text runs left to right. items: [{ key, str, size, fill, tracking, gap }] */
function runLine(items, x, y, { gap = 18 } = {}) {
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

function arrow(x, y, color = C.muted, s = 10) {
  return `<path d="M${x} ${y} h${s * 1.9} M${x + s * 1.1} ${y - s * 0.7} l${s * 0.8} ${s * 0.7} -${s * 0.8} ${s * 0.7}" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function diamond(cx, cy, r, fill, opacity = 1) {
  return `<path d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z" fill="${fill}" opacity="${opacity}"/>`;
}

function write(name, svg) {
  writeFileSync(path.join(OUT, name), svg);
  const kb = (Buffer.byteLength(svg) / 1024).toFixed(1);
  console.log(`  ${name.padEnd(16)} ${kb.padStart(6)} KB`);
}

/* ---------------------------------------------------------------------- hero */

function hero() {
  const nameStr = "ABHINABA DAS";
  const nameSize = 204;
  const name = K.outline(F.display, nameStr, { x: 84, y: 452, size: nameSize });
  if (name.width > 1120) throw new Error(`hero name too wide: ${name.width}`);

  const spec = runLine(
    [
      { str: "BTECH CS&AI / POLARIS", fill: "#B7C4D6", size: 21 },
      { str: "VEER GATHA 5.0 / SUPER 100", fill: "#B7C4D6", size: 21 },
      { str: "AWS FIRST COMMIT 2026", fill: "#B7C4D6", size: 21 },
      { str: "ASANSOL / INDIA", fill: "#B7C4D6", size: 21 },
    ],
    84,
    738,
    { gap: 30 },
  );
  if (spec.width > 1432) throw new Error(`hero spec line too wide: ${spec.width}`);

  const rollLines = [
    "BUILDING SEARCH THAT EXPLAINS ITSELF",
    "SHIPPING PAYMENT RAILS",
    "WRANGLING AGENTS THAT ACT",
    "WRITING POEMS AT 3AM",
  ];
  const rollStep = 52;
  const roll = [...rollLines, rollLines[0]]
    .map((line, i) => {
      const y = 534 + i * rollStep;
      const slash = K.text(F.mono, "/", { x: 84, y, size: 36, fill: C.ember });
      const t = K.text(F.mono, line, {
        x: 84 + slash.width + 14,
        y,
        size: 36,
        tracking: 2.4,
        fill: C.soft,
      });
      return slash.markup + t.markup;
    })
    .join("\n");

  const pill =
    `<g>
      <rect x="1212" y="72" width="304" height="50" rx="25" fill="${C.ember}" fill-opacity="0.07" stroke="${C.ember}" stroke-opacity="0.34" stroke-width="1.5"/>
      <circle cx="1246" cy="97" r="10" fill="${C.mint}" opacity="0.16" class="ping"/>
      <circle cx="1246" cy="97" r="5" fill="${C.mint}" class="pulse"/>
      ${K.centredText(F.mono, "OPEN TO COLLAB", { x: 1268, cy: 97, size: 20, tracking: 3.1, fill: "#E9F7F2" }).markup}
    </g>`;

  const orbCx = 1376;
  const orbCy = 352;
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2 - Math.PI / 2;
    const long = i % 4 === 0;
    const r1 = long ? 178 : 184;
    const r2 = 192;
    return `<line x1="${K.n(orbCx + Math.cos(a) * r1)}" y1="${K.n(orbCy + Math.sin(a) * r1)}" x2="${K.n(orbCx + Math.cos(a) * r2)}" y2="${K.n(orbCy + Math.sin(a) * r2)}" stroke="#9FB2CC" stroke-opacity="${long ? 0.4 : 0.18}" stroke-width="${long ? 2 : 1.5}" stroke-linecap="round"/>`;
  }).join("\n");

  const defs = `
    <linearGradient id="heroBg" x1="0" y1="0" x2="0.7" y2="1">
      ${K.stop("#05070C", 1, "0")}
      ${K.stop("#080C14", 1, "0.52")}
      ${K.stop("#040609", 1, "1")}
    </linearGradient>
    <radialGradient id="glowWarm">
      ${K.stop("#FF5A1F", 0.46, "0")}
      ${K.stop("#FF5A1F", 0.16, "0.42")}
      ${K.stop("#FF5A1F", 0, "0.78")}
    </radialGradient>
    <radialGradient id="glowViolet">
      ${K.stop("#7B61FF", 0.30, "0")}
      ${K.stop("#7B61FF", 0.09, "0.45")}
      ${K.stop("#7B61FF", 0, "0.8")}
    </radialGradient>
    <radialGradient id="glowDeep">
      ${K.stop("#FF8A4C", 0.14, "0")}
      ${K.stop("#FF8A4C", 0, "0.75")}
    </radialGradient>
    <linearGradient id="nameFill" x1="0" y1="0" x2="1" y2="0.75">
      ${K.stop("#FFFFFF", 1, "0")}
      ${K.stop("#FFEDE0", 1, "0.38")}
      ${K.stop("#FFB587", 1, "0.72")}
      ${K.stop("#FF5A1F", 1, "1")}
    </linearGradient>
    <linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0">
      ${K.stop("#FFFFFF", 0, "0")}
      ${K.stop("#FFFFFF", 0.85, "0.5")}
      ${K.stop("#FFFFFF", 0, "1")}
    </linearGradient>
    <linearGradient id="frameEdge" x1="0" y1="0" x2="1" y2="1">
      ${K.stop("#FF5A1F", 0.55, "0")}
      ${K.stop("#7B61FF", 0.16, "0.45")}
      ${K.stop("#FF5A1F", 0.05, "1")}
    </linearGradient>
    <radialGradient id="orbCore">
      ${K.stop("#FF5A1F", 0.26, "0")}
      ${K.stop("#FF5A1F", 0.06, "0.6")}
      ${K.stop("#FF5A1F", 0, "1")}
    </radialGradient>
    <linearGradient id="fadeMaskY" x1="0" y1="0" x2="0" y2="1">
      ${K.stop("#FFFFFF", 0.08, "0")}
      ${K.stop("#FFFFFF", 0.55, "0.42")}
      ${K.stop("#FFFFFF", 0.05, "1")}
    </linearGradient>
    <mask id="gridFade">
      <rect width="${W}" height="780" fill="url(#fadeMaskY)"/>
    </mask>
    <mask id="nameMask">
      <path d="${name.d}" fill="#FFFFFF"/>
    </mask>
    <pattern id="gemGrid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M64 0H0V64" fill="none" stroke="#93A7C4" stroke-opacity="0.16" stroke-width="1"/>
    </pattern>
    <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="#FFFFFF" fill-opacity="0.55"/>
    </pattern>
    <clipPath id="heroFrame">
      <rect width="${W}" height="780" rx="34"/>
    </clipPath>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>`;

  const css = `
    .driftA { animation: driftA 34s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .driftB { animation: driftB 44s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .driftC { animation: driftC 52s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .gridFlow { animation: gridFlow 26s linear infinite; }
    .sheen { animation: sheen 9s cubic-bezier(.4,0,.2,1) infinite; }
    .ringA { animation: spin 72s linear infinite; transform-box: view-box; transform-origin: ${orbCx}px ${orbCy}px; }
    .ringB { animation: spinRev 54s linear infinite; transform-box: view-box; transform-origin: ${orbCx}px ${orbCy}px; }
    .satA { animation: spin 26s linear infinite; transform-box: view-box; transform-origin: ${orbCx}px ${orbCy}px; }
    .satB { animation: spinRev 18s linear infinite; transform-box: view-box; transform-origin: ${orbCx}px ${orbCy}px; }
    .pulse { animation: pulse 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .ping { animation: ping 2.6s ease-out infinite; transform-box: fill-box; transform-origin: center; }
    .roll { animation: roll 19s cubic-bezier(.76,0,.24,1) infinite; }
    .corePulse { animation: corePulse 6s ease-in-out infinite; transform-box: view-box; transform-origin: ${orbCx}px ${orbCy}px; }

    @keyframes driftA { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-70px,46px) scale(1.09); } }
    @keyframes driftB { 0%,100% { transform: translate(0,0) scale(1.04); } 50% { transform: translate(64px,-38px) scale(0.96); } }
    @keyframes driftC { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-40px,-30px) scale(1.06); } }
    @keyframes gridFlow { from { transform: translateY(0); } to { transform: translateY(64px); } }
    @keyframes sheen { 0%, 58% { transform: translateX(-820px); } 92%, 100% { transform: translateX(2100px); } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes spinRev { to { transform: rotate(-360deg); } }
    @keyframes pulse { 0%,100% { opacity: 0.55; transform: scale(0.82); } 50% { opacity: 1; transform: scale(1.18); } }
    @keyframes ping { 0% { opacity: 0.35; transform: scale(0.7); } 70%,100% { opacity: 0; transform: scale(2.4); } }
    @keyframes roll {
      0%, 19% { transform: translateY(0); }
      25%, 44% { transform: translateY(-${rollStep}px); }
      50%, 69% { transform: translateY(-${rollStep * 2}px); }
      75%, 94% { transform: translateY(-${rollStep * 3}px); }
      100% { transform: translateY(-${rollStep * 4}px); }
    }
    @keyframes corePulse { 0%,100% { opacity: 0.7; } 50% { opacity: 1; } }`;

  const body = `
  <g clip-path="url(#heroFrame)">
    <rect width="${W}" height="780" fill="url(#heroBg)"/>

    <g class="driftA"><ellipse cx="1210" cy="60" rx="640" ry="420" fill="url(#glowWarm)"/></g>
    <g class="driftB"><ellipse cx="250" cy="770" rx="720" ry="440" fill="url(#glowViolet)"/></g>
    <g class="driftC"><ellipse cx="840" cy="330" rx="760" ry="330" fill="url(#glowDeep)"/></g>

    <g mask="url(#gridFade)" opacity="0.85">
      <g class="gridFlow">
        <rect x="-64" y="-64" width="${W + 128}" height="908" fill="url(#gemGrid)"/>
      </g>
    </g>

    <rect width="${W}" height="780" fill="url(#scanlines)" opacity="0.018"/>

    <!-- top bar -->
    <g>
      <rect x="84" y="72" width="76" height="76" rx="22" fill="${C.ember}" fill-opacity="0.10" stroke="${C.ember}" stroke-opacity="0.34" stroke-width="1.5"/>
      ${K.centredText(F.display, "AD", { x: 122, cy: 110, size: 34, tracking: 1, fill: C.text }).markup}
      ${K.text(F.mono, "@ABHINABA75", { x: 184, y: 106, size: 24, tracking: 5, fill: C.text }).markup}
      ${K.text(F.mono, "WRITER / DEVELOPER / OPERATOR", { x: 184, y: 138, size: 18, tracking: 3.8, fill: C.dim }).markup}
      ${pill}
      ${K.text(F.mono, "ASANSOL / INDIA / UTC+5:30", { x: 1516, y: 154, size: 20, tracking: 3, fill: C.dim, anchor: "end" }).markup}
    </g>

    <!-- eyebrow -->
    <line x1="84" y1="252" x2="132" y2="252" stroke="${C.ember}" stroke-width="2.5" stroke-linecap="round"/>
    ${K.text(F.mono, "PROFILE / 2026", { x: 150, y: 260, size: 22, tracking: 6, fill: C.ember2 }).markup}

    <!-- wordmark -->
    <path d="${name.d}" fill="url(#nameFill)"/>
    <g mask="url(#nameMask)">
      <g transform="rotate(-16 ${W / 2} 390)">
        <rect x="-320" y="200" width="560" height="420" fill="url(#sheenGrad)" opacity="0.5" class="sheen"/>
      </g>
    </g>

    <!-- rotating specialities -->
    <clipPath id="rollClip"><rect x="84" y="498" width="1080" height="${rollStep}"/></clipPath>
    <g clip-path="url(#rollClip)">
      <g class="roll">
${roll}
      </g>
    </g>

    ${K.text(F.serif, "Half engineer, half poet — the same obsession with a clean line.", {
      x: 84,
      y: 640,
      size: fit(F.serif, "Half engineer, half poet — the same obsession with a clean line.", 1070, 46),
      tracking: 0,
      fill: C.soft,
    }).markup}

    <!-- orbit instrument -->
    <line x1="1204" y1="196" x2="1204" y2="640" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1.5"/>
    ${ticks}
    <g class="ringA">
      <circle cx="${orbCx}" cy="${orbCy}" r="172" stroke="#A9BCD6" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="2 9" stroke-linecap="round"/>
    </g>
    <g class="ringB">
      <circle cx="${orbCx}" cy="${orbCy}" r="142" stroke="${C.ember}" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="46 30" stroke-linecap="round"/>
    </g>
    <circle cx="${orbCx}" cy="${orbCy}" r="108" stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="1.5"/>
    <circle cx="${orbCx}" cy="${orbCy}" r="86" fill="url(#orbCore)" stroke="${C.ember}" stroke-opacity="0.30" stroke-width="1.5" class="corePulse"/>
    <g class="satA"><circle cx="${orbCx}" cy="${orbCy - 172}" r="5" fill="${C.ember}"/><circle cx="${orbCx}" cy="${orbCy - 172}" r="11" fill="${C.ember}" opacity="0.18"/></g>
    <g class="satB"><circle cx="${orbCx + 142}" cy="${orbCy}" r="4" fill="${C.gold}"/></g>
    ${K.centredText(F.display, "E075", { x: orbCx, cy: orbCy - 8, size: 44, tracking: 2, fill: C.text, anchor: "middle" }).markup}
    ${K.centredText(F.mono, "OPERATOR", { x: orbCx, cy: orbCy + 34, size: 15, tracking: 4.4, fill: C.dim, anchor: "middle" }).markup}

    <!-- spec sheet -->
    <line x1="84" y1="700" x2="1516" y2="700" stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="1.5"/>
    ${spec.markup}

    <!-- frame -->
    <rect x="1" y="1" width="${W - 2}" height="778" rx="34" stroke="url(#frameEdge)" stroke-width="2"/>
    ${[
      [40, 40, 1, 1],
      [1560, 40, -1, 1],
      [40, 740, 1, -1],
      [1560, 740, -1, -1],
    ]
      .map(
        ([x, y, sx, sy]) =>
          `<path d="M${x} ${y + sy * 26}V${y}H${x + sx * 26}" stroke="${C.ember}" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round"/>`,
      )
      .join("\n")}

    <rect width="${W}" height="780" filter="url(#grain)" opacity="0.05" style="mix-blend-mode: overlay"/>
  </g>`;

  write(
    "hero.svg",
    K.sheet({
      width: W,
      height: 780,
      title: "Abhinaba Das — profile hero",
      desc: "Animated hero: the name Abhinaba Das in ember gradient type over a drifting aurora grid, with an orbit instrument marked E075 / OPERATOR and a live status of open to collaborate.",
      defs,
      css,
      body,
    }),
  );
}

/* -------------------------------------------------------------------- ticker */

function ticker() {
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
          ${K.stop("#FF5A1F", 1, "0.5")}
          ${K.stop("#FF8A4C", 1, "1")}
        </linearGradient>
        <linearGradient id="edgeFadeGrad" x1="0" y1="0" x2="1" y2="0">
          ${K.stop("#000000", 1, "0")}
          ${K.stop("#FFFFFF", 1, "0.08")}
          ${K.stop("#FFFFFF", 1, "0.92")}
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

/* --------------------------------------------------------------------- ruler */

function ruler() {
  const ticks = Array.from({ length: 17 }, (_, i) => {
    const x = 64 + i * 92;
    return `<line x1="${x}" y1="13" x2="${x}" y2="21" stroke="#8B98AC" stroke-opacity="0.26" stroke-width="1.5"/>`;
  }).join("");

  write(
    "ruler.svg",
    K.sheet({
      width: W,
      height: 32,
      title: "Section rule",
      desc: "A hairline with a pulse of ember light travelling along it.",
      defs: `
        <linearGradient id="spark" x1="0" y1="0" x2="1" y2="0">
          ${K.stop("#FF5A1F", 0, "0")}
          ${K.stop("#FF5A1F", 0.9, "0.5")}
          ${K.stop("#FF5A1F", 0, "1")}
        </linearGradient>`,
      css: `.spark { animation: travel 7.5s cubic-bezier(.55,0,.45,1) infinite; }
            @keyframes travel { 0% { transform: translateX(-260px); } 70%, 100% { transform: translateX(1600px); } }`,
      body: `<g>${ticks}</g>
        <line x1="0" y1="15" x2="${W}" y2="15" stroke="#7C8AA0" stroke-opacity="0.48" stroke-width="2"/>
        <rect x="0" y="13.5" width="260" height="3" fill="url(#spark)" class="spark"/>
        ${diamond(30, 15, 4, C.ember, 0.8)}`,
    }),
  );
}

/* --------------------------------------------------------------- project card */

function workArt(which) {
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
      <g style="transform-box: view-box; transform-origin: 436px 152px;" class="arcSpin">
        <circle cx="436" cy="152" r="46" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="6"/>
        <circle cx="436" cy="152" r="46" pathLength="100" stroke="${C.ember}" stroke-width="6" stroke-linecap="round" stroke-dasharray="68 32" transform="rotate(-90 436 152)"/>
      </g>
              ${K.centredText(F.display, "68%", { x: 436, cy: 152, size: 26, tracking: 1, fill: C.text, anchor: "middle" }).markup}

    </g>`;
}

function workCard({ index, tag, title, pitch, chips, link, art }) {
  const idx = K.text(F.mono, K.pad2(index), { x: 76, y: 96, size: 22, tracking: 6, fill: C.ember });
  const tagLine = K.text(F.mono, `/ ${tag}`, {
    x: 76 + idx.width + 18,
    y: 96,
    size: 22,
    tracking: 4,
    fill: C.dim,
  });

  const titleSize = fit(F.display, title, 880, 66, 0);
  const pitchSize = fit(F.serif, pitch, 860, 36);
  let cx = 76;
  let chipMarkup = "";
  for (const chipText of chips) {
    const chip = K.chip(chipText, cx, 300, { height: 44, size: 20, padX: 18 });
    chipMarkup += chip.markup;
    cx += chip.width + 12;
  }
  if (cx > 990) throw new Error(`card ${index} chips overflow: ${cx}`);

  const linkText = K.text(F.mono, link, { x: 76, y: 372, size: 20, tracking: 2.6, fill: C.ember2 });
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
      ${K.stop("#FF5A1F", 0.55, "0")}
      ${K.stop("#7B61FF", 0.18, "0.52")}
      ${K.stop("#FF5A1F", 0.10, "1")}
    </linearGradient>
    <radialGradient id="cardGlow">
      ${K.stop("#FF5A1F", 0.16, "0")}
      ${K.stop("#FF5A1F", 0, "0.7")}
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      ${K.stop("#FF5A1F", 0, "0")}
      ${K.stop("#FF7A38", 0.16, "0.5")}
      ${K.stop("#FF5A1F", 0, "1")}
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
    .meterWide { animation: meter 5s ease-in-out infinite; }
    .tick { animation: tick 3.2s ease-in-out infinite; }
    .arcSpin { animation: spin 40s linear infinite; }
    @keyframes beam { from { transform: translateY(0); } to { transform: translateY(252px); } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulseLine { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -100; } }
    @keyframes hexPulse { 0%,100% { opacity: 0.65; } 50% { opacity: 1; } }
    @keyframes meter { 0%,100% { width: 96px; } 50% { width: 126px; } }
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

/* ------------------------------------------------------------------ live row */

function liveRow() {
  const cols = [
    { n: "01", name: "PAY", tag: "PAYMENTS / CRYPTO + FIAT", url: "pay.itsabhinaba.in", x: 76 },
    { n: "02", name: "MAIL", tag: "AI EMAIL STUDIO", url: "email.itsabhinaba.in", x: 596 },
    { n: "03", name: "SITE", tag: "WRITER'S HOME", url: "itsabhinaba.in", x: 1116 },
  ];

  const col = cols
    .map(
      (c, i) => `<g>
        <line x1="${c.x}" y1="118" x2="${c.x + 420}" y2="118" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1.5"/>
        <circle cx="${c.x + 6}" cy="112" r="4" fill="${C.mint}" class="liveDot" style="animation-delay:-${i * 0.5}s"/>
        ${K.text(F.mono, `${c.n} / ${c.tag}`, { x: c.x + 22, y: 118, size: 19, tracking: 3.4, fill: C.dim }).markup}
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
          ${K.stop("#FF5A1F", 0.28, "0.55")}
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

/* -------------------------------------------------------------------- toolkit */

function toolkit() {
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
      long ? 0.35 : 0.15
    }" stroke-width="1.5" stroke-linecap="round"/>`;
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
          ${K.stop("#FF5A1F", 0.42, "0")}
          ${K.stop("#7B61FF", 0.16, "0.5")}
          ${K.stop("#FF5A1F", 0.07, "1")}
        </linearGradient>
        <radialGradient id="tkGlow">
          ${K.stop("#FF5A1F", 0.22, "0")}
          ${K.stop("#7B61FF", 0.10, "0.45")}
          ${K.stop("#7B61FF", 0, "0.78")}
        </radialGradient>
        <radialGradient id="tkCore">
          ${K.stop("#FF5A1F", 0.30, "0")}
          ${K.stop("#FF5A1F", 0.06, "0.62")}
          ${K.stop("#FF5A1F", 0, "1")}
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
          <circle cx="${cx}" cy="${cy}" r="78" stroke="#A9BCD6" stroke-opacity="0.30" stroke-width="1.5" stroke-dasharray="2 8"/>
        </g>
        <g class="tk1" style="transform-box: view-box; transform-origin: ${cx}px ${cy}px;">
          <circle cx="${cx}" cy="${cy}" r="130" stroke="${C.ember}" stroke-opacity="0.40" stroke-width="1.5" stroke-dasharray="34 26"/>
        </g>
        <g class="tk2" style="transform-box: view-box; transform-origin: ${cx}px ${cy}px;">
          <circle cx="${cx}" cy="${cy}" r="182" stroke="#A9BCD6" stroke-opacity="0.18" stroke-width="1.5" stroke-dasharray="2 10"/>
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

/* ---------------------------------------------------------------------- quote */

function quote() {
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
          ${K.stop("#FF5A1F", 0.20, "0")}
          ${K.stop("#FF5A1F", 0, "0.72")}
        </radialGradient>
        <linearGradient id="quoteEdge" x1="0" y1="0" x2="1" y2="1">
          ${K.stop("#FFC46B", 0.30, "0")}
          ${K.stop("#FF5A1F", 0.10, "1")}
        </linearGradient>
        <linearGradient id="lineDraw" x1="0" y1="0" x2="1" y2="0">
          ${K.stop("#FF5A1F", 1, "0")}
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
        ${K.text(F.mono, "/ VEER GATHA 5.0 / SUPER 100 / NATIONAL CHAMPION POET", { x: x + sigWidth + 26, y: 420, size: 20, tracking: 3.6, fill: C.dim }).markup}

        <circle cx="1330" cy="176" r="3" fill="${C.gold}" class="speck"/>
        <circle cx="1462" cy="300" r="2" fill="${C.ember}" class="speck" style="animation-delay:-4s"/>
        <circle cx="1240" cy="360" r="2.5" fill="${C.violet}" class="speck" style="animation-delay:-8s"/>
        <circle cx="1500" cy="120" r="2" fill="${C.mint}" class="speck" style="animation-delay:-2s"/>`,
    }),
  );
}

/* --------------------------------------------------------------------- footer */

function footer() {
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
          ${K.stop("#FF5A1F", 0.34, "0")}
          ${K.stop("#FF5A1F", 0.08, "0.45")}
          ${K.stop("#FF5A1F", 0, "0.78")}
        </radialGradient>
        <linearGradient id="footEdge" x1="0" y1="0" x2="1" y2="1">
          ${K.stop("#FF5A1F", 0.5, "0")}
          ${K.stop("#7B61FF", 0.14, "0.55")}
          ${K.stop("#FF5A1F", 0.08, "1")}
        </linearGradient>`,
      css: `
        .bar { animation: bar 2.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .caret { animation: caret 1.1s steps(1,end) infinite; }
        @keyframes bar { 0%,100% { transform: scaleY(0.42); } 50% { transform: scaleY(1); } }
        @keyframes caret { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }`,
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
        ${K.text(F.mono, "E075 / ASANSOL, INDIA / 2026", { x: 84, y: 406, size: 19, tracking: 3.4, fill: C.dim }).markup}
        ${K.text(F.mono, "HAND-BUILT. NO TEMPLATES.", { x: 1516, y: 406, size: 19, tracking: 3.4, fill: C.ember2, anchor: "end" }).markup}`,
    }),
  );
}

/* ----------------------------------------------------------------------- main */

mkdirSync(OUT, { recursive: true });
console.log("writing assets/");
hero();
ticker();
ruler();
workCard({
  index: 1,
  tag: "OPEN SOURCE / MIT",
  title: "MINI SEARCH ENGINE",
  pitch: "A full-text search engine for your own files that shows you why each hit ranked.",
  chips: ["PYTHON", "SQLITE FTS5", "BM25", "FASTAPI"],
  link: "minisearch.itsabhinaba.in",
  art: "search",
});
workCard({
  index: 2,
  tag: "AWS FIRST COMMIT 2026",
  title: "RECON-AGENT",
  pitch: "A multi-agent engine that reconciles GST input tax credit and chases what is owed.",
  chips: ["BEDROCK", "STRANDS SDK", "DYNAMODB", "REACT 19"],
  link: "github.com/abhinaba75/gst-recon-agent",
  art: "agent",
});
workCard({
  index: 3,
  tag: "TEAM BUILD / SEM 1",
  title: "VENDOR COMPLIANCE PORTAL",
  pitch: "A four-tier onboarding platform. I owned the state engine, auth and RBAC.",
  chips: ["VANILLA JS", "FIREBASE AUTH", "CHART.JS", "LOCALDB"],
  link: "github.com/abhinaba75/b2b-vendor-onboarding-compliance-ojt-sem1-pst",
  art: "portal",
});
liveRow();
toolkit();
quote();
footer();
console.log("done.");
