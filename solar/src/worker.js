// A tiny image service: GET /card/<name>.svg renders one card from freshly
// fetched GitHub data. Images are cached for five minutes, the GitHub read for
// ten, so a profile refresh picks up a new commit without hammering the API.
//
// A D1 row keeps the read shared between isolates (and keeps the snapshot in
// reserve); without a binding it degrades to an in-isolate cache.

import { fetchLive, fetchAvatar } from "./github.js";
import { renderCard, CARD_NAMES, clean } from "./render.js";
import { SNAPSHOT } from "./snapshot.js";

const DATA_TTL = 10 * 60 * 1000;
const SVG_TTL = 5 * 60;
const AVATAR_TTL = 24 * 60 * 60;

const memory = { data: null, dataAt: 0, avatar: null, avatarAt: 0 };
let schemaPromise = null;
// A page loads five cards at once; they should share one read, not start five.
let dataInFlight = null;
let avatarInFlight = null;

function database(env) {
  if (!env || !env.DB) return null;
  if (!schemaPromise) {
    schemaPromise = env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at INTEGER NOT NULL)",
    )
      .run()
      .catch(() => {});
  }
  return env.DB;
}

async function readRow(env, key) {
  const db = database(env);
  if (!db) return null;
  try {
    return await db
      .prepare("SELECT body, updated_at FROM cache WHERE key = ?")
      .bind(key)
      .first();
  } catch {
    return null;
  }
}

async function writeRow(env, key, body, updatedAt) {
  const db = database(env);
  if (!db) return;
  try {
    await db
      .prepare(
        "INSERT INTO cache (key, body, updated_at) VALUES (?, ?, ?) " +
          "ON CONFLICT(key) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at",
      )
      .bind(key, body, updatedAt)
      .run();
  } catch {
    // A read-only or unavailable database must not fail the image.
  }
}

async function loadData(env, token) {
  const now = Date.now();
  if (memory.data && now - memory.dataAt < DATA_TTL) return memory.data;

  const row = await readRow(env, "data");
  if (row && now - row.updated_at < DATA_TTL) {
    try {
      const value = JSON.parse(row.body);
      memory.data = value;
      memory.dataAt = row.updated_at;
      return value;
    } catch {
      // Fall through and refresh.
    }
  }

  let value;
  let reason = "";
  try {
    if (!dataInFlight) {
      dataInFlight = fetchLive(token).finally(() => {
        dataInFlight = null;
      });
    }
    value = await dataInFlight;
    value.source = "live";
  } catch (error) {
    reason = error && error.message ? error.message : String(error);
    console.error("solar: live read failed", reason);
    if (row) {
      try {
        value = { ...JSON.parse(row.body), source: "stale" };
      } catch {
        value = { ...SNAPSHOT, source: "snapshot" };
      }
    } else {
      value = { ...SNAPSHOT, source: "snapshot" };
    }
  }

  if (value.source === "live") await writeRow(env, "data", JSON.stringify(value), now);
  memory.data = value;
  memory.dataAt = value.source === "live" ? now : now - DATA_TTL + 60_000;
  return value;
}

async function loadAvatar(env) {
  const now = Date.now();
  if (memory.avatar && now - memory.avatarAt < AVATAR_TTL) return memory.avatar;

  const row = await readRow(env, "avatar");
  if (row && row.body.startsWith("data:image/") && now - row.updated_at < AVATAR_TTL) {
    memory.avatar = row.body;
    memory.avatarAt = now;
    return row.body;
  }

  let value = row && row.body.startsWith("data:image/") ? row.body : SNAPSHOT.avatar;
  try {
    if (!avatarInFlight) {
      avatarInFlight = fetchAvatar().finally(() => {
        avatarInFlight = null;
      });
    }
    value = await avatarInFlight;
    await writeRow(env, "avatar", value, now);
  } catch {
    // The bundled portrait is the same face; keep drawing.
  }
  memory.avatar = value;
  memory.avatarAt = now;
  return value;
}

const CARD_HEADERS = {
  "content-type": "image/svg+xml; charset=utf-8",
  "cache-control": `public, max-age=${SVG_TTL}, s-maxage=${SVG_TTL}, stale-while-revalidate=3600`,
  "access-control-allow-origin": "*",
  "x-content-type-options": "nosniff",
};

async function cardResponse(name, tier, token, env) {
  if (!CARD_NAMES.includes(name)) return new Response("not found", { status: 404 });
  const [data, avatar] = await Promise.all([loadData(env, token), loadAvatar(env)]);
  let svg;
  let source = data.source || "live";
  let generatedAt = data.generatedAt || "";
  try {
    svg = renderCard(name, data, tier, avatar);
  } catch {
    const fallback = { ...SNAPSHOT, source: "snapshot" };
    source = "snapshot";
    generatedAt = fallback.generatedAt;
    svg = renderCard(name, fallback, tier, avatar);
  }
  if (!svg) return new Response("not found", { status: 404 });
  return new Response(svg, {
    headers: {
      ...CARD_HEADERS,
      "x-solar-source": source,
      "x-solar-generated": generatedAt,
    },
  });
}

function page(tier) {
  const phone = tier === "phone";
  const base = phone ? "?tier=phone" : "";
  const cards = [
    ["hero", "The solar system"],
    ["sun", "The sun"],
    ["moons", "Moons"],
    ["planets", "Planets"],
    ["orbit", "Orbit log"],
  ];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Live solar system — Abhinaba Das</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #05070f; color: #eef1f8; font: 15px/1.55 "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 1120px; margin: 0 auto; padding: 56px 24px 80px; }
  .eyebrow { margin: 0 0 10px; color: #e8c07d; font: 12px/1 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .32em; text-transform: uppercase; }
  h1 { margin: 0 0 12px; font-size: clamp(30px, 5vw, 46px); letter-spacing: -.03em; }
  p { max-width: 62ch; color: #9aa8c0; margin: 0 0 8px; }
  p a { color: #e8c07d; }
  img { display: block; width: 100%; height: auto; margin: 22px auto 0; }
  figure { margin: 0; }
  figcaption { margin-top: 6px; color: #5d6a85; font: 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .16em; text-transform: uppercase; }
  .switch { display: inline-flex; gap: 8px; margin-top: 26px; }
  .switch a { border: 1px solid #232b47; border-radius: 999px; padding: 7px 14px; color: #c9d2e6; text-decoration: none; font: 12px/1 ui-monospace, monospace; letter-spacing: .08em; }
  .switch a[aria-current] { border-color: #e8c07d; color: #e8c07d; }
  footer { margin-top: 40px; color: #5d6a85; font: 12px/1.6 ui-monospace, monospace; }
</style>
</head>
<body>
<main>
  <p class="eyebrow">Live from GitHub</p>
  <h1>Solar System</h1>
  <p>These cards are drawn on request from GitHub data — repositories, stars, contributions and profile. Language shares come from the last full read; everything else refreshes every ten minutes. The orbits move, the stars breathe and the heatmap arrives as a wave: all inside the SVG.</p>
  <div class="switch">
    <a href="/" ${phone ? "" : 'aria-current="page"'}>desktop</a>
    <a href="/?tier=phone" ${phone ? 'aria-current="page"' : ""}>phone</a>
  </div>
  ${cards
    .map(
      ([name, caption]) => `<figure>
    <img src="/card/${name}.svg${base}" alt="${caption}" loading="lazy" width="${phone ? 700 : 1400}">
    <figcaption>${caption}</figcaption>
  </figure>`,
    )
    .join("")}
  <footer>GET /card/&lt;hero|sun|moons|planets|orbit&gt;.svg — add ?tier=phone for the narrow cut.<br>Images re-render from a ten-minute read of GitHub; figures may lag a commit by a few minutes. Language shares refresh when the service is rebuilt.</footer>
</main>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const token = env && env.GITHUB_TOKEN ? env.GITHUB_TOKEN : "";
    const tier = url.searchParams.get("tier") === "phone" ? "phone" : "desk";

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(page(tier), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" },
      });
    }

    if (url.pathname === "/healthz") {
      return new Response("ok", { headers: { "content-type": "text/plain" } });
    }


    const match = url.pathname.match(/^\/card\/([a-z]+)\.svg$/);
    if (match) return cardResponse(clean(match[1]), tier, token, env);

    if (url.pathname === "/favicon.ico") return new Response(null, { status: 204 });

    return new Response("not found", {
      status: 404,
      headers: { "content-type": "text/plain" },
    });
  },
};
