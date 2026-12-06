// Builds a static preview of the GitHub profile README.
//
//   node scripts/build.js
//
// It is a rendering check, not a second product: the markup mirrors what
// GitHub's markdown pipeline produces (same element set, same sanitising rules
// for the tags used here) so layout problems show up before a push.

import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function wrap(body) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Abhinaba Das — profile README preview</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0d1117;
      --fg: #e6edf3;
      --muted: #8b949e;
      --accent: #4493f8;
      --border: #30363d;
      --code-bg: #161b22;
    }
    html[data-theme="light"] {
      color-scheme: light;
      --bg: #ffffff;
      --fg: #1f2328;
      --muted: #59636e;
      --accent: #0969da;
      --border: #d1d9e0;
      --code-bg: #f6f8fa;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      font-size: 16px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    main { max-width: 1012px; margin: 0 auto; padding: 32px 32px 96px; }
    .banner {
      display: flex; justify-content: space-between; gap: 16px; align-items: center;
      margin: 0 0 28px; padding-bottom: 12px; border-bottom: 1px solid var(--border);
      font-size: 12px; color: var(--muted);
    }
    .banner code { background: var(--code-bg); padding: 2px 6px; border-radius: 6px; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    img { max-width: 100%; height: auto; }
    h1, h2, h3, h4 { margin: 24px 0 16px; line-height: 1.25; font-weight: 600; }
    h1 { font-size: 2em; padding-bottom: .3em; border-bottom: 1px solid var(--border); }
    h2 { font-size: 1.5em; padding-bottom: .3em; border-bottom: 1px solid var(--border); }
    h3 { font-size: 1.25em; }
    p { margin: 0 0 16px; }
    ul, ol { padding-left: 2em; margin: 0 0 16px; }
    li { margin: 4px 0; }
    li::marker { color: var(--muted); }
    strong { font-weight: 600; }
    em { font-style: italic; }
    hr { border: 0; border-top: 1px solid var(--border); margin: 24px 0; }
    pre { background: var(--code-bg); border-radius: 6px; padding: 16px; overflow: auto; font-size: 85%; }
    code { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
    :not(pre) > code { background: var(--code-bg); border-radius: 6px; padding: .2em .4em; font-size: 85%; }
    blockquote { margin: 0 0 16px; padding: 0 1em; color: var(--muted); border-left: .25em solid var(--border); }
    table { border-collapse: collapse; width: 100%; margin: 0 0 16px; display: block; overflow: auto; }
    th, td { border: 1px solid var(--border); padding: 6px 13px; }
    tr:nth-child(2n) td { background: color-mix(in srgb, var(--code-bg) 60%, transparent); }
    details { margin: 0 0 16px; }
    summary { cursor: pointer; font-weight: 600; }
    .center { text-align: center; }
    .center img { display: inline-block; }
  </style>
</head>
<body>
  <main>
    <div class="banner">
      <span>Preview of <code>README.MD</code> — <a href="https://github.com/abhinaba75/abhinaba75">abhinaba75/abhinaba75</a></span>
      <span>
        <a href="?theme=light">light</a> · <a href="?theme=dark">dark</a>
      </span>
    </div>
    ${body}
  </main>
  <script>
    const theme = new URLSearchParams(location.search).get("theme");
    if (theme) document.documentElement.dataset.theme = theme;
  </script>
</body>
</html>
`;
}

export async function build() {
  const md = await readFile(join(ROOT, "README.MD"), "utf8");

  let body;
  try {
    const { marked } = await import("marked");
    body = marked.parse(md, { gfm: true, breaks: false });
  } catch {
    body = `<pre>${escapeHtml(md)}</pre>`;
  }

  const outDir = join(ROOT, "dist");
  await mkdir(outDir, { recursive: true });
  await cp(join(ROOT, "assets"), join(outDir, "assets"), { recursive: true });
  await writeFile(join(outDir, "index.html"), wrap(body));
}

const isMain =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  build()
    .then(() => console.log("Built dist/index.html from README.MD"))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
