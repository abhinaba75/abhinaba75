// Reads the live numbers the cards draw.
//
// GitHub's REST API rate-limits the whole Cloudflare egress block (403, 60
// requests an hour per IP), so the default path reads the public HTML GitHub
// serves to browsers: profile, repository list and the contribution calendar.
// Language *bytes* are the one thing only the API exposes, so those come from
// the last full read bundled in snapshot.js. If a GITHUB_TOKEN is configured,
// everything is read from the API instead and language shares are live too.

import { USER, PROJECT_ORDER, PROJECT_COPY, AVATAR } from "./config.js";
import { SNAPSHOT } from "./snapshot.js";

const API = "https://api.github.com";
const API_HEADERS = {
  accept: "application/vnd.github+json",
  "user-agent": "solar-system-cards",
};
const HTML_HEADERS = {
  accept: "text/html,application/xhtml+xml",
  "user-agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
};
const TIMEOUT_MS = 8000;

// A stalled GitHub connection must not hold an image request open.
async function request(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function json(url, token) {
  const headers = token ? { ...API_HEADERS, authorization: `Bearer ${token}` } : API_HEADERS;
  const res = await request(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function html(url) {
  // GitHub occasionally sheds a burst of anonymous reads; one retry is cheap.
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await request(url, { headers: HTML_HEADERS });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return await res.text();
    } catch (error) {
      lastError = error;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw lastError;
}

function cleanRepoName(name) {
  return name.toLowerCase().startsWith("allmyreposareprivate") ? null : name;
}

function pickProjects(repos) {
  const rank = new Map(PROJECT_ORDER.map((name, i) => [name, i]));
  return [...repos]
    .sort((a, b) => {
      const ra = rank.has(a.name) ? rank.get(a.name) : 99;
      const rb = rank.has(b.name) ? rank.get(b.name) : 99;
      if (ra !== rb) return ra - rb;
      return String(b.pushedAt).localeCompare(String(a.pushedAt));
    })
    .slice(0, 3)
    .map((repo) => ({
      name: repo.name,
      description:
        PROJECT_COPY[repo.name] || repo.description || "A public repository, still taking shape.",
      language: repo.language || "",
      forks: repo.forks | 0,
      stars: repo.stars | 0,
      pushedAt: repo.pushedAt,
    }));
}

function percentages(entries, total) {
  const raw = entries.map((e) => (e.bytes / total) * 100);
  const out = raw.map(Math.floor);
  const left = 100 - out.reduce((a, b) => a + b, 0);
  const order = raw
    .map((value, i) => [value - Math.floor(value), i])
    .sort((a, b) => b[0] - a[0]);
  for (let i = 0; i < left; i++) out[order[i % order.length][1]]++;
  return out;
}

function languageRows(totals) {
  const entries = [...totals.entries()]
    .map(([name, bytes]) => ({ name, bytes }))
    .filter((e) => e.bytes > 0)
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 5);
  const total = entries.reduce((a, b) => a + b.bytes, 0);
  if (!total) throw new Error("no language bytes");
  const pcts = percentages(entries, total);
  return entries.map((e, i) => ({ ...e, pct: pcts[i] }));
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayLabel(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function rangeLabel(start, end) {
  const b = new Date(`${end}T00:00:00Z`);
  return `${dayLabel(start)} — ${dayLabel(end)}, ${b.getUTCFullYear()}`;
}

/* ---------- contribution calendar (same HTML GitHub renders) ---------- */

function parseContributions(source) {
  const tips = new Map();
  for (const m of source.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g,
  )) {
    tips.set(m[1], m[2]);
  }
  const days = [];
  for (const m of source.matchAll(/<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
    const tag = m[0];
    const id = (tag.match(/id="([^"]+)"/) || [])[1];
    const level = Number((tag.match(/data-level="(\d)"/) || [])[1] || 0);
    const tip = (id && tips.get(id)) || "";
    const count = tip.match(/^(\d[\d,]*) contribution/);
    days.push({
      date: m[1],
      level,
      count: count ? Number(count[1].replace(/,/g, "")) : 0,
    });
  }
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  if (days.length < 182) throw new Error("short contribution history");

  // The grid is Monday-first, so the window is the last 26 complete weeks.
  let end = days.length - 1;
  while (end >= 0 && new Date(`${days[end].date}T00:00:00Z`).getUTCDay() !== 0) end--;
  const start = end - 26 * 7 + 1;
  const window = days.slice(start, end + 1);
  if (window.length !== 182) throw new Error("incomplete contribution window");

  const weeks = [];
  let total = 0;
  let active = 0;
  let peak = 0;
  let peakIndex = 0;
  for (let w = 0; w < 26; w++) {
    const week = window.slice(w * 7, w * 7 + 7);
    weeks.push(week);
    week.forEach((day, d) => {
      total += day.count;
      if (day.count > 0) active++;
      if (day.count > peak) {
        peak = day.count;
        peakIndex = w * 7 + d;
      }
    });
  }
  return {
    start: window[0].date,
    end: window[window.length - 1].date,
    label: rangeLabel(window[0].date, window[window.length - 1].date),
    total,
    active,
    days: 182,
    peak,
    peakIndex,
    weeks,
  };
}

export async function fetchContributions() {
  return parseContributions(await html(`https://github.com/users/${USER}/contributions`));
}

/* ---------- profile + repository pages ---------- */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

function plainText(value) {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
      if (code[0] === "#") {
        const numeric = code[1] === "x" || code[1] === "X"
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10);
        return Number.isFinite(numeric) ? String.fromCodePoint(numeric) : match;
      }
      return ENTITIES[code] ?? match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

function parseProfile(source) {
  const name = source.match(/<span class="p-name[^"]*" itemprop="name">([\s\S]*?)<\/span>/);
  const location = source.match(/aria-label="Home location: ([^"]+)"/);
  const repos = source.match(/Repositories[\s\S]{0,600}?Counter[^>]*>(\d+)</);
  if (!name) throw new Error("profile name not found");
  return {
    name: plainText(name[1]),
    login: USER,
    location: location ? plainText(location[1]) : SNAPSHOT.profile.location,
    publicRepos: repos ? Number(repos[1]) : SNAPSHOT.profile.publicRepos,
  };
}

function parseRepos(source) {
  const starts = [...source.matchAll(/<li class="col-12 d-flex flex-justify-between width-full/g)]
    .map((m) => m.index)
    .filter((index) => index != null);
  if (!starts.length) throw new Error("repository list not found");

  const repos = [];
  starts.forEach((from, i) => {
    const chunk = source.slice(from, starts[i + 1] ?? source.length);
    const name = chunk.match(/href="\/[^"/]+\/([^"/]+)" itemprop="name codeRepository"/);
    if (!name) return;
    const repoName = name[1];
    const description = chunk.match(/itemprop="description">([\s\S]*?)<\/p>/);
    const language = chunk.match(/itemprop="programmingLanguage"[^>]*>([^<]+)</);
    const forks = chunk.match(
      new RegExp(`href="/[^"/]+/${repoName}/forks"[\\s\\S]*?</svg>\\s*([\\d,]+)`),
    );
    const stars = chunk.match(
      new RegExp(`href="/[^"/]+/${repoName}/stargazers"[\\s\\S]*?</svg>\\s*([\\d,]+)`),
    );
    const pushed = chunk.match(/<relative-time datetime="([^"]+)"/);
    repos.push({
      name: repoName,
      description: description ? plainText(description[1]) : "",
      language: language ? plainText(language[1]) : "",
      forks: forks ? Number(forks[1].replace(/,/g, "")) : 0,
      stars: stars ? Number(stars[1].replace(/,/g, "")) : 0,
      pushedAt: pushed ? pushed[1] : "",
      fork: /Forked from|class="[^"]*\bfork\b/.test(chunk),
    });
  });
  if (!repos.length) throw new Error("no repositories parsed");
  return repos;
}

/* ---------- the two reads ---------- */

function compose({ profile, repos, languages, contributions }) {
  const own = repos
    .filter((repo) => !repo.fork && repo.name !== USER && cleanRepoName(repo.name))
    .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)));
  return {
    generatedAt: new Date().toISOString(),
    profile,
    languages,
    languagesTotal: languages.reduce((a, b) => a + b.bytes, 0),
    projects: pickProjects(own),
    contributions,
  };
}

export async function fetchLiveHtml() {
  const [profileSource, repoSource, contributions] = await Promise.all([
    html(`https://github.com/${USER}`),
    html(`https://github.com/${USER}?tab=repositories&type=source`),
    fetchContributions(),
  ]);
  const profile = parseProfile(profileSource);
  const repos = parseRepos(repoSource);
  return compose({
    profile,
    repos,
    // Language bytes are API-only; reuse the last full read.
    languages: SNAPSHOT.languages.map((row) => ({ ...row })),
    contributions,
  });
}

export async function fetchLiveApi(token) {
  const [profile, repos, contributions] = await Promise.all([
    json(`${API}/users/${USER}`, token),
    json(`${API}/users/${USER}/repos?per_page=100&sort=pushed`, token),
    fetchContributions(),
  ]);
  if (!Array.isArray(repos)) throw new Error("repos response is not a list");
  const own = repos.filter((repo) => !repo.fork && repo.name !== USER && cleanRepoName(repo.name));
  const totals = new Map();
  await Promise.all(
    own.map(async (repo) => {
      try {
        const langs = await json(`${API}/repos/${USER}/${repo.name}/languages`, token);
        for (const [name, bytes] of Object.entries(langs)) {
          totals.set(name, (totals.get(name) || 0) + bytes);
        }
      } catch {
        // One repository failing shouldn't cost us the whole card.
      }
    }),
  );
  return compose({
    profile: {
      name: profile.name || profile.login,
      login: profile.login,
      location: profile.location || "India",
      publicRepos: profile.public_repos | 0,
    },
    repos: own.map((repo) => ({
      name: repo.name,
      description: repo.description || "",
      language: repo.language || "",
      forks: repo.forks_count | 0,
      stars: repo.stargazers_count | 0,
      pushedAt: repo.pushed_at,
      fork: false,
    })),
    languages: languageRows(totals),
    contributions,
  });
}

export function fetchLive(token) {
  return token ? fetchLiveApi(token) : fetchLiveHtml();
}

export async function fetchAvatar() {
  const res = await request(AVATAR, {
    headers: { "user-agent": "solar-system-cards", accept: "image/*" },
  });
  if (!res.ok) throw new Error(`avatar ${res.status}`);
  const type = res.headers.get("content-type") || "image/jpeg";
  const bytes = new Uint8Array(await res.arrayBuffer());
  return `data:${type};base64,${base64(bytes)}`;
}

export function base64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}
