// Draws the five cards as self-contained SVGs from live GitHub data.
// Everything is shaped and wrapped here because an <img> can't run a script:
// no layout engine, no external files, no fonts to install.

import { GLYPHS } from "./glyphs.js";
import { ICONS } from "./icons.js";
import { INTER_W400, INTER_W700 } from "./metrics.js";
import {
  TIER,
  LANGUAGES,
  FALLBACK_LANGUAGE,
  SITE,
  SCHOOL,
  USER,
} from "./config.js";

const C = {
  ink: "#EEF1F8",
  body: "#C3CBE0",
  soft: "#C9D2E6",
  muted: "#7884A4",
  dim: "#737F9F",
  gold: "#E8C07D",
  border: "#242B49",
  panel: "#0C1325",
  panelBorder: "#1E263D",
  track: "#191E31",
  moonBody: "#B9C4D8",
  chip: "#121A2C",
  chipBorder: "#232C46",
  ring: "#9FB2D6",
};

const HEAT = ["#141B2E", "#182650", "#1F356F", "#2B4FA6", "#3E74D8"];
const MONO_ADVANCE = 0.6;

/* ---------- text ---------- */

const KEEP = /[^\x20-\x7E\u00A0\u00B7\u2013\u2014\u2018\u2019\u201C\u201D\u2026\u00D7]/g;

export function clean(value) {
  return String(value ?? "")
    .replace(KEEP, "")
    .replace(/\s+/g, " ")
    .trim();
}

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function measure(text, size, weight = 400, mono = false) {
  if (mono) return text.length * MONO_ADVANCE * size;
  const table = weight >= 600 ? INTER_W700 : INTER_W400;
  let width = 0;
  for (const ch of text) width += (table[ch] ?? 0.55) * size;
  return width;
}

function truncate(text, maxWidth, size, weight = 400, mono = false) {
  if (measure(text, size, weight, mono) <= maxWidth) return text;
  const ellipsis = "…";
  const chars = [...text];
  while (chars.length && measure(chars.join("") + ellipsis, size, weight, mono) > maxWidth) {
    chars.pop();
  }
  return chars.join("").trimEnd() + ellipsis;
}

function wrap(text, maxWidth, size, weight = 400, maxLines = Infinity, mono = false) {
  const words = text.split(" ").filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next, size, weight, mono) <= maxWidth || !line) {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const cut = lines.slice(0, maxLines);
    cut[maxLines - 1] = truncate(
      `${cut[maxLines - 1]} ${lines[maxLines]}`.trim(),
      maxWidth,
      size,
      weight,
      mono,
    );
    return cut;
  }
  return lines;
}

// Text is drawn as glyph outlines: GitHub's image proxy sets font-src 'none',
// so even a data-URI @font-face is blocked there. Paths keep the artwork exact.
function glyphKey(weight, mono) {
  if (mono) return "m4";
  if (weight >= 750) return "i8";
  if (weight >= 650) return "i7";
  if (weight >= 550) return "i6";
  return "i4";
}

const glyphId = (key, code) => `g-${key}-${code.toString(16)}`;

function text(x, y, value, options = {}) {
  const {
    size = 16,
    weight = 400,
    fill = C.ink,
    anchor = "start",
    spacing = 0,
    mono = false,
    opacity = 1,
  } = options;
  const key = glyphKey(weight, mono);
  const chars = [...value];
  let width = 0;
  for (const char of chars) width += measure(char, size, weight, mono) + spacing;
  if (width) width -= spacing;
  let pen = anchor === "end" ? x - width : anchor === "middle" ? x - width / 2 : x;
  const uses = [];
  for (const char of chars) {
    const code = char.codePointAt(0);
    if (GLYPHS[key][code]) {
      uses.push(
        `<use href="#${glyphId(key, code)}" transform="translate(${round(pen)} ${round(y)}) scale(${size})"/>`,
      );
    }
    pen += measure(char, size, weight, mono) + spacing;
  }
  return `<g fill="${fill}"${opacity !== 1 ? ` opacity="${opacity}"` : ""}>${uses.join("")}</g>`;
}

// One outline per glyph the body actually references, in first-use order.
function glyphDefs(body) {
  const seen = new Set();
  let out = "";
  for (const match of body.matchAll(/<use href="#(g-(?:i[4678]|m4)-[0-9a-f]+)"/g)) {
    const id = match[1];
    if (seen.has(id)) continue;
    seen.add(id);
    const [, key, code] = /^g-(i[4678]|m4)-([0-9a-f]+)$/.exec(id);
    out += `<path id="${id}" d="${GLYPHS[key][parseInt(code, 16)]}"/>`;
  }
  return out;
}

const round = (value) => Math.round(value * 100) / 100;

// The badge is only on the masthead; every card's accessible name carries the
// same provenance so a directly opened image never passes off old data as new.
const sourceNote = (data) =>
  data.source === "stale" ? " — last GitHub read" : data.source === "snapshot" ? " — snapshot" : "";

/* ---------- shapes ---------- */

const rect = (x, y, w, h, r, fill, extra = "") =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${r}" fill="${fill}"${extra}/>`;

const circle = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(r)}" fill="${fill}"${extra}/>`;

function icon(name, cx, cy, size, fill) {
  const path = ICONS[name];
  if (!path) return "";
  const scale = size / 24;
  return `<path d="${path}" fill="${fill}" transform="translate(${round(cx - size / 2)} ${round(cy - size / 2)}) scale(${scale})"/>`;
}

function brandTile(language, cx, cy, size) {
  const spec = LANGUAGES[language] || FALLBACK_LANGUAGE;
  const r = size * 0.25;
  const glyph = size * 0.58;
  return [
    rect(cx - size / 2, cy - size / 2, size, size, r, spec.color, ' stroke="rgba(255,255,255,0.16)" stroke-width="1"'),
    icon(spec.icon, cx, cy, glyph, spec.ink),
  ].join("");
}

function languageChip(language, right, y, size = 17) {
  const spec = LANGUAGES[language] || FALLBACK_LANGUAGE;
  const tile = size * 1.55;
  const label = truncate(language || "Code", 150, size, 600);
  const textWidth = measure(label, size, 600);
  const padX = 9;
  const width = padX * 2 + tile + 6 + textWidth;
  const x = right - width;
  const height = size * 1.85;
  return [
    rect(x, y - height / 2, width, height, 9, C.chip, ` stroke="${C.chipBorder}" stroke-width="1"`),
    rect(x + padX, y - tile / 2, tile, tile, tile * 0.26, spec.color),
    icon(spec.icon, x + padX + tile / 2, y, tile * 0.6, spec.ink),
    text(x + padX + tile + 6, y + size * 0.34, label, { size, weight: 600, fill: C.soft }),
  ].join("");
}

function forkGlyph(x, y, color) {
  return `<g stroke="${color}" stroke-width="1.5" fill="none" stroke-linecap="round">
    <circle cx="${x + 2.4}" cy="${y - 3.4}" r="1.9"/>
    <circle cx="${x + 2.4}" cy="${y + 6.6}" r="1.9"/>
    <circle cx="${x + 11}" cy="${y - 0.4}" r="1.9"/>
    <path d="M${x + 2.4} ${y - 1.5}v6.2M${x + 11} ${y + 1.5}c0 3.2-3.6 3.4-6.2 4.4"/>
  </g>`;
}

function starGlyph(x, y, color) {
  return `<path transform="translate(${x} ${y})" d="M0 -4.4 1.3 -1.4 4.6 -1.1 2.1 1.1 2.8 4.3 0 2.6 -2.8 4.3 -2.1 1.1 -4.6 -1.1 -1.3 -1.4Z" fill="${color}"/>`;
}

/* ---------- stars, orbits, heatmap ---------- */

function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const STARS = (() => {
  const random = seeded(19750608);
  return Array.from({ length: 46 }, () => ({
    x: random(),
    y: random(),
    r: 0.6 + random() * 1.1,
    o: 0.16 + random() * 0.42,
    d: 6 + random() * 9,
    delay: -(random() * 9),
  })).map((star) => ({ ...star, r: +star.r.toFixed(2), o: +star.o.toFixed(2), d: +star.d.toFixed(1), delay: +star.delay.toFixed(1) }));
})();

function starField(w, h) {
  return `<g>${STARS.map(
    (star) =>
      `<circle class="tw" cx="${round(star.x * w)}" cy="${round(star.y * h)}" r="${star.r}" fill="#C9D6F2" opacity="${star.o}" style="animation-duration:${star.d}s;animation-delay:${star.delay}s"/>`,
  ).join("")}</g>`;
}

function orbitalGlyph(cx, cy, size, color) {
  return `<g transform="translate(${round(cx)} ${round(cy)})">
    <circle r="${round(size * 0.13)}" fill="#101728" stroke="${color}" stroke-width="1.2"/>
    <g class="spin" style="animation-duration:26s">
      <ellipse rx="${round(size * 0.46)}" ry="${round(size * 0.17)}" fill="none" stroke="${color}" stroke-width="1.2" transform="rotate(-20)"/>
      <circle cx="${round(size * 0.4)}" cy="${round(-size * 0.14)}" r="${round(size * 0.07)}" fill="${color}"/>
    </g>
  </g>`;
}

/* ---------- document ---------- */

const CSS = `
.tw{animation:tw 8s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.13}50%{opacity:.85}}
.spin{transform-origin:0 0;animation:spin 90s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.pulse{animation:pulse 7s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.55}50%{opacity:1}}
.halo{animation:halo 7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes halo{0%,100%{opacity:.25;transform:scale(.96)}50%{opacity:.6;transform:scale(1.04)}}
.float{animation:float 11s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.grow{transform-box:fill-box;transform-origin:left center;animation:grow 1.1s cubic-bezier(.22,.85,.3,1) both}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.cell{animation:cellin .6s cubic-bezier(.2,.7,.3,1) both;transform-box:fill-box;transform-origin:center}
@keyframes cellin{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.peak{animation:peak 4.2s ease-in-out 1.1s infinite}
@keyframes peak{0%,100%{opacity:0}50%{opacity:1}}
.ping{animation:ping 2.6s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ping{0%{opacity:.5;transform:scale(.4)}70%,100%{opacity:0;transform:scale(1.9)}}
@media (prefers-reduced-motion: reduce){
  .tw,.spin,.pulse,.halo,.float,.grow,.cell,.peak,.ping{animation:none!important}
  .grow{transform:none!important}
}
`;

function doc({ w, h, title, defs = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#0B1024"/><stop offset=".55" stop-color="#080C1B"/><stop offset="1" stop-color="#070A16"/>
</linearGradient>
<radialGradient id="warm" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#E8C07D" stop-opacity=".18"/>
  <stop offset=".55" stop-color="#E8C07D" stop-opacity=".05"/>
  <stop offset="1" stop-color="#E8C07D" stop-opacity="0"/>
</radialGradient>
    <radialGradient id="cool" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#5B8DEF" stop-opacity=".12"/><stop offset="1" stop-color="#5B8DEF" stop-opacity="0"/>
</radialGradient>
${defs}
${glyphDefs(body)}
</defs>
<style><![CDATA[${CSS}]]></style>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
${body}
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="${C.border}" stroke-opacity=".85"/>
</svg>`;
}

function avatar(cx, cy, r, dataUrl) {
  const id = "av";
  const defs = `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
  const body = [
    `<circle class="pulse" cx="${cx}" cy="${cy}" r="${r + 26}" fill="url(#warm)"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="none" stroke="${C.gold}" stroke-width="2.6"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="none" stroke="${C.gold}" stroke-width="1" opacity=".22"/>`,
    dataUrl
      ? `<image x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" href="${dataUrl}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`
      : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1A2340"/>`,
  ].join("");
  return { defs, body };
}

/* ---------- shared bits ---------- */

function sectionLabel(x, y, label, tier) {
  return text(x, y, label, {
    size: tier.label.size,
    fill: C.gold,
    spacing: tier.label.ls,
    mono: true,
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Only a read that just succeeded is called live: a stale row or the bundled
// snapshot says so instead, with the date it was taken.
function headerLive(w, pad, y, now, tier, source) {
  const live = !source || source === "live";
  const stale = source === "stale";
  const time = `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")} UTC`;
  const date = `${MONTHS[now.getUTCMonth()]} ${now.getUTCDate()}`;
  const state = live ? "LIVE" : stale ? "LAST READ" : "SNAPSHOT";
  const desk = tier.w > 900;
  const label = desk ? `${state} · ${live || stale ? time : date}` : state;
  const spacing = 2.6;
  const width = measure(label, 16, 400, true) + label.length * spacing;
  const right = w - pad;
  const dotX = right - width - 14;
  return [
    live ? `<g class="ping" style="animation-delay:.2s"><circle cx="${dotX}" cy="${y - 5}" r="3.2" fill="${C.gold}"/></g>` : "",
    circle(dotX, y - 5, 3, live ? C.gold : C.muted),
    text(right, y, label, { size: 16, fill: desk ? C.dim : C.muted, spacing, mono: true, anchor: "end" }),
  ].join("");
}

function footer(w, pad, tier, tagline) {
  return [
    text(pad, tier.footerY, SITE, { size: tier.w > 900 ? 20 : 17, fill: C.muted, mono: true }),
    text(w - pad, tier.footerY, tagline, {
      size: tier.w > 900 ? 20 : 17,
      fill: C.muted,
      anchor: "end",
      mono: true,
    }),
  ].join("");
}

/* ---------- 1. hero ---------- */

function heroCard(data, tier, avatarUrl) {
  const { w, pad, hero: h, heroScene: scene } = tier;
  const { cx, cy } = scene;
  const now = new Date(data.generatedAt);
  const av = avatar(cx, cy, scene.avatar, avatarUrl);
  const rings = [180, 250, 320, 432];

  const ringMarkup = rings
    .map(
      (r) =>
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.ring}" stroke-opacity="${r > 400 ? 0.13 : 0.18}" stroke-width="1.1" stroke-dasharray="2 7" stroke-linecap="round"/>`,
    )
    .join("");

  const orbits = [
    [250, 132, 74],
    [320, 24, 108],
    [432, 206, 150],
  ]
    .map(
      ([r, angle, duration]) =>
        `<g transform="translate(${cx} ${cy}) rotate(${angle})"><g class="spin" style="animation-duration:${duration}s"><circle cx="0" cy="${-r}" r="2.4" fill="${C.gold}" opacity=".7"/></g></g>`,
    )
    .join("");

  const planets = (data.languages || [])
    .slice(0, 5)
    .map((language, index) => {
      const [angle, radius] = scene.slots[index] || [0, 300];
      const radians = (angle * Math.PI) / 180;
      const x = cx + Math.cos(radians) * radius;
      const y = cy + Math.sin(radians) * radius;
      const spec = LANGUAGES[language.name] || FALLBACK_LANGUAGE;
      const name = truncate(language.name, 220, scene.name, 700);
      const pct = `${language.pct}%`;
      const nameWidth = measure(name, scene.name, 700);
      const pctWidth = measure(pct, scene.pct, 400, true);
      const gap = 7;
      const total = nameWidth + gap + pctWidth;
      let startX = -total / 2;
      // Keep long labels inside the plate even when a planet sits near an edge.
      if (x + startX < pad) startX = pad - x;
      if (x + startX + total > w - pad) startX = w - pad - x - total;
      return [
        `<g transform="translate(${round(x)} ${round(y)})">`,
        `<g class="float" style="animation-duration:${10 + index * 1.6}s;animation-delay:${-index * 1.7}s">`,
        rect(-scene.tile / 2, -scene.tile / 2, scene.tile, scene.tile, scene.tile * 0.25, spec.color, ' stroke="rgba(255,255,255,0.16)" stroke-width="1"'),
        icon(spec.icon, 0, 0, scene.icon, spec.ink),
        `</g>`,
        text(startX, scene.labelGap, name, { size: scene.name, weight: 700, fill: C.ink }),
        text(startX + nameWidth + gap, scene.labelGap, pct, {
          size: scene.pct,
          fill: C.soft,
          mono: true,
        }),
        `</g>`,
      ].join("");
    })
    .join("");

  const login = `@${clean(data.profile.login || USER).toUpperCase()}`;
  const labelWidth = measure("SOLAR SYSTEM", tier.label.size, 400, true) + 12 * tier.label.ls;
  const dotX = pad + labelWidth + 10;

  const body = [
    starField(w, h),
    `<circle cx="${w - 260}" cy="150" r="330" fill="url(#cool)"/>`,
    ringMarkup,
    orbits,
    av.body,
    sectionLabel(pad, tier.headerY, "SOLAR SYSTEM", tier),
    text(dotX, tier.headerY, "·", { size: tier.label.size, fill: C.dim, mono: true }),
    text(dotX + 14, tier.headerY, login, {
      size: tier.label.size,
      fill: "#DDE4F4",
      spacing: 2.6,
      mono: true,
    }),
    headerLive(w, pad, tier.headerY, now, tier, data.source),
    planets,
    footer(w, pad, tier, tier.w > 900 ? "planets = languages · moons = repositories" : "planets = languages"),
  ].join("");

  return doc({
    w,
    h,
    title: `${data.profile.name} — the solar system${data.source === "live" || !data.source ? ", live from GitHub" : data.source === "stale" ? ", from the last GitHub read" : ", from a GitHub snapshot"}`,
    defs: av.defs,
    body,
  });
}

/* ---------- 2. sun ---------- */

function sunCard(data, tier, avatarUrl) {
  const { w, pad, sunCard: card } = tier;
  const latest = data.projects[0]?.name || "mini-search-engine";
  const lead = clean(
    `B.Tech CS&AI at ${SCHOOL}. Software engineer, helping`,
  );
  const tail = clean(
    `open-source projects ship to production. Currently building ${latest}.`,
  );
  const bodyWidth = tier.w > 900 ? card.bodyWidth : w - pad * 2;
  const lines = tier.w > 900
    ? [...wrap(lead, bodyWidth, card.body, 400, 1), ...wrap(tail, bodyWidth, card.body, 400, 2)]
    : wrap(`${lead} ${tail}`, bodyWidth, card.body, 400, 5);
  const bodyEnd = card.bodyY + (lines.length - 1) * card.bodyLH;
  const metaY = bodyEnd + (tier.w > 900 ? 52 : 42);
  const metaParts = tier.w > 900
    ? [clean(`${data.profile.location} · ${SCHOOL} · ${data.profile.publicRepos} public repositories`)]
    : [clean(`${data.profile.location} · ${SCHOOL}`), clean(`${data.profile.publicRepos} public repositories`)];
  const metaLines = metaParts.flatMap((part) => wrap(part, bodyWidth, card.meta, 400, 2, true));
  const h = Math.max(tier.sun, metaY + (metaLines.length - 1) * 26 + 64);

  const titleSize = (() => {
    const max = tier.w > 900 ? 880 : w - pad * 2;
    let size = card.title;
    while (size > 40 && measure(clean(data.profile.name).toUpperCase(), size, 800) > max) size -= 2;
    return size;
  })();

  const av = avatar(card.avatarX, card.avatarY, card.avatar, avatarUrl);
  const title = clean(data.profile.name).toUpperCase();

  const body = [
    `<circle cx="${card.avatarX}" cy="${card.avatarY}" r="${card.avatar * 3}" fill="url(#warm)"/>`,
    av.body,
    sectionLabel(pad, tier.w > 900 ? 76 : 86, "THE SUN", tier),
    text(pad, card.titleY, title, {
      size: titleSize,
      weight: 800,
      fill: C.ink,
      spacing: tier.w > 900 ? -2.4 : -1.2,
    }),
    lines
      .map((line, index) =>
        text(pad, card.bodyY + index * card.bodyLH, line, { size: card.body, fill: C.body }),
      )
      .join(""),
    metaLines
      .map((line, index) =>
        text(pad, metaY + index * 26, line, {
          size: card.meta,
          fill: C.muted,
          mono: true,
        }),
      )
      .join(""),
  ].join("");

  return doc({
    w,
    h,
    title: `${data.profile.name} — ${data.profile.publicRepos} public repositories${sourceNote(data)}`,
    defs: av.defs,
    body,
  });
}

/* ---------- 3. moons ---------- */

function moonsCard(data, tier) {
  const { w, pad, moonsCard: card } = tier;
  const projects = data.projects.slice(0, 3);
  const columns = tier.w > 900 ? 3 : 1;
  const cardWidth = columns === 3 ? (w - pad * 2 - card.gap * 2) / 3 : w - pad * 2;
  const h = columns === 3
    ? tier.moons
    : card.top + 3 * card.height + 2 * card.gap + 46;

  const cards = Array.from({ length: Math.min(3, Math.max(projects.length, 1)) })
    .map((_, index) => {
      const project = projects[index] || { name: "Coming soon", description: "The next orbit is still being charted.", language: "", forks: 0, stars: 0 };
      const x = columns === 3 ? pad + index * (cardWidth + card.gap) : pad;
      const y = card.top + (columns === 3 ? 0 : index * (card.height + card.gap));
      const inner = cardWidth - card.pad * 2;
      const title = truncate(clean(project.name), inner, card.title, 700);
      const description = clean(project.description);
      const lines = wrap(description, inner, card.body, 400, 3);
      const footerY = y + card.metaY - card.top;
      const forks = `${project.forks} ${project.forks === 1 ? "fork" : "forks"}`;
      const meta = [];
      meta.push(forkGlyph(x + card.pad, footerY - 5, C.muted));
      meta.push(text(x + card.pad + 19, footerY, forks, { size: card.meta, fill: C.muted, mono: true }));
      if (project.stars > 0) {
        meta.push(starGlyph(x + card.pad + 24 + measure(forks, card.meta, 400, true), footerY - 6, C.muted));
        meta.push(text(
          x + card.pad + 36 + measure(forks, card.meta, 400, true),
          footerY,
          String(project.stars),
          { size: card.meta, fill: C.muted, mono: true },
        ));
      }
      if (project.language) {
        meta.push(languageChip(project.language, x + cardWidth - card.pad, footerY, card.meta));
      }
      return [
        rect(x, y, cardWidth, card.height, 16, C.panel, ` stroke="${C.panelBorder}" stroke-width="1"`),
        text(x + card.pad, y + card.labelY - card.top, `MOON ${String(index + 1).padStart(2, "0")}`, {
          size: card.label,
          fill: C.gold,
          spacing: 3.2,
          mono: true,
        }),
        orbitalGlyph(x + cardWidth - card.pad - 12, y + card.labelY - card.top - 8, card.icon, "#4B5876"),
        text(x + card.pad, y + card.titleY - card.top, title, { size: card.title, weight: 700, fill: C.ink }),
        lines
          .map((line, i) =>
            text(x + card.pad, y + card.bodyY - card.top + i * card.bodyLH, line, {
              size: card.body,
              fill: C.moonBody,
            }),
          )
          .join(""),
        meta.join(""),
      ].join("");
    })
    .join("");

  const body = [
    sectionLabel(pad, tier.w > 900 ? 71 : 60, "MOONS", tier),
    text(tier.w > 900 ? w - pad : pad, tier.w > 900 ? 71 : 90, "repositories I wrote — forks excluded", {
      size: tier.w > 900 ? 18 : 17,
      fill: C.dim,
      anchor: tier.w > 900 ? "end" : "start",
      mono: true,
    }),
    cards,
  ].join("");

  return doc({
    w,
    h,
    title: `${data.profile.name} — the repositories he wrote${sourceNote(data)}`,
    body,
  });
}

/* ---------- 4. planets ---------- */

function planetsCard(data, tier) {
  const { w, pad, planetsCard: card } = tier;
  const languages = data.languages.slice(0, 5);
  const h = card.firstY + (languages.length - 1) * card.rowH + card.barH / 2 + (tier.w > 900 ? 68 : 59);

  const rows = languages
    .map((language, index) => {
      const y = card.firstY + index * card.rowH;
      const spec = LANGUAGES[language.name] || FALLBACK_LANGUAGE;
      const width = Math.max(card.barH, (language.pct / 100) * card.barW);
      return [
        brandTile(language.name, card.tileX + card.tile / 2, y, card.tile),
        text(card.nameX, y + card.name * 0.35, truncate(language.name, 220, card.name, 700), {
          size: card.name,
          weight: 700,
          fill: C.ink,
        }),
        rect(card.barX, y - card.barH / 2, card.barW, card.barH, card.barH / 2, C.track),
        `<g class="grow" style="animation-delay:${index * 90}ms">${rect(card.barX, y - card.barH / 2, width, card.barH, card.barH / 2, spec.color)}</g>`,
        text(card.pctX, y + card.pct * 0.34, `${language.pct}%`, {
          size: card.pct,
          fill: C.soft,
          anchor: "end",
          mono: true,
        }),
      ].join("");
    })
    .join("");

  const body = [
    sectionLabel(pad, tier.w > 900 ? 71 : 58, "PLANETS", tier),
    text(tier.w > 900 ? w - pad : pad, tier.w > 900 ? 71 : 84, "share of bytes across my own repositories", {
      size: tier.w > 900 ? 18 : 17,
      fill: C.dim,
      anchor: tier.w > 900 ? "end" : "start",
      mono: true,
    }),
    rows,
  ].join("");

  return doc({
    w,
    h,
    title: `${data.profile.name} — language planets that move with his repositories${sourceNote(data)}`,
    body,
  });
}

/* ---------- 5. orbit log ---------- */

function orbitCard(data, tier) {
  const { w, pad, orbitCard: card } = tier;
  const h = tier.orbit;
  const { weeks, peakIndex } = data.contributions;

  const cells = weeks
    .map((week, col) =>
      week
        .map((day, row) => {
          const x = card.gridX + col * (card.cell + card.gap);
          const y = card.gridY + row * (card.cell + card.gap);
          const index = col * 7 + row;
          const isPeak = index === peakIndex;
          const fill = isPeak ? C.gold : HEAT[Math.min(4, day.level)] || HEAT[0];
          const delay = col * 16 + row * 7;
          return [
            `<g class="cell" style="animation-delay:${delay}ms">`,
            rect(x, y, card.cell, card.cell, card.radius, fill),
            isPeak
              ? `<rect class="peak" x="${x}" y="${y}" width="${card.cell}" height="${card.cell}" rx="${card.radius}" fill="none" stroke="${C.gold}" stroke-width="6" stroke-opacity=".3"/>`
              : "",
            `</g>`,
          ].join("");
        })
        .join(""),
    )
    .join("");

  const stats = [
    ["DAYS IN ORBIT", String(data.contributions.active), `of ${data.contributions.days}`],
    ["REVOLUTIONS", String(data.contributions.total), ""],
    ["PEAK DAY", String(data.contributions.peak), "contributions"],
  ];

  let statsMarkup = "";
  if (tier.w > 900) {
    statsMarkup = stats
      .map(([label, value, unit], index) => {
        const labelY = card.statLabelY[index];
        const valueY = card.statValueY[index];
        const valueWidth = measure(value, card.statValue, 800);
        return [
          text(card.statsX, labelY, label, {
            size: card.statLabel,
            fill: C.muted,
            spacing: 2.6,
            mono: true,
          }),
          text(card.statsX, valueY, value, { size: card.statValue, weight: 800, fill: C.ink, spacing: -1 }),
          unit
            ? text(card.statsX + valueWidth + 10, valueY, unit, {
                size: card.statUnit,
                fill: "#93A0C0",
              })
            : "",
        ].join("");
      })
      .join("");
  } else {
    statsMarkup = stats
      .map(([label, value, unit], index) => {
        const x = card.statX[index];
        return [
          text(x, card.statLabelY, label, {
            size: card.statLabel,
            fill: C.muted,
            spacing: 2.2,
            mono: true,
          }),
          text(x, card.statValueY, value, { size: card.statValue, weight: 800, fill: C.ink, spacing: -0.6 }),
          unit
            ? text(x, card.statUnitY, unit, { size: card.statUnit, fill: "#93A0C0" })
            : "",
        ].join("");
      })
      .join("");
  }

  const weeksLabel = `· 26 weeks`;
  const body = [
    sectionLabel(pad, tier.w > 900 ? 71 : 60, "ORBIT LOG", tier),
    text(w - pad, tier.w > 900 ? 62 : 60, weeksLabel, {
      size: tier.w > 900 ? 18 : 18,
      fill: C.dim,
      anchor: "end",
      mono: true,
    }),
    cells,
    text(pad, card.captionY, `${data.contributions.label} · gold = peak day`, {
      size: card.caption,
      fill: C.dim,
      mono: true,
    }),
    statsMarkup,
  ].join("");

  return doc({
    w,
    h,
    title: `${data.profile.name} — 26 weeks in orbit, ${data.contributions.total} contributions${sourceNote(data)}`,
    body,
  });
}

/* ---------- entry ---------- */

const CARDS = {
  hero: heroCard,
  sun: sunCard,
  moons: moonsCard,
  planets: planetsCard,
  orbit: orbitCard,
};

export const CARD_NAMES = Object.keys(CARDS);

export function renderCard(name, data, tierName = "desk", avatarUrl = "") {
  const tier = TIER[tierName] || TIER.desk;
  const draw = CARDS[name];
  if (!draw) return null;
  return draw(data, tier, avatarUrl);
}
