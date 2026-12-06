// Hero composition.

import { W, C, F, fit, runLine, write } from "../layout.mjs";
import * as K from "../assets/svg-kit.mjs";

/* ---------------------------------------------------------------------- hero */

export function hero() {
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
      ${K.stop(C.ember, 0.46, "0")}
      ${K.stop(C.ember, 0.16, "0.42")}
      ${K.stop(C.ember, 0, "0.78")}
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
      ${K.stop(C.ember, 1, "1")}
    </linearGradient>
    <linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0">
      ${K.stop("#FFFFFF", 0, "0")}
      ${K.stop("#FFFFFF", 0.85, "0.5")}
      ${K.stop("#FFFFFF", 0, "1")}
    </linearGradient>
    <linearGradient id="frameEdge" x1="0" y1="0" x2="1" y2="1">
      ${K.stop(C.ember, 0.55, "0")}
      ${K.stop("#7B61FF", 0.16, "0.45")}
      ${K.stop(C.ember, 0.05, "1")}
    </linearGradient>
    <radialGradient id="orbCore">
      ${K.stop(C.ember, 0.26, "0")}
      ${K.stop(C.ember, 0.06, "0.6")}
      ${K.stop(C.ember, 0, "1")}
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
      ${K.text(F.mono, "WRITER / DEVELOPER / OPERATOR", { x: 184, y: 139, size: 20, tracking: 3.4, fill: C.dim }).markup}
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
