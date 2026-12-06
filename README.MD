<p align="center">
  <img src="assets/hero.svg" alt="Abhinaba Das — writer, developer, operator. BTech CS&AI at Polaris School of Technology, Asansol, India. Open to collaborate." />
</p>

<img src="assets/ticker.svg" alt="Search engines, payment rails, AI agents, open source, poetry — shipping from Asansol." />

## The short version

I'm **Abhinaba Das** — 18, a CS&AI undergrad at **Polaris School of Technology**, and a builder from Asansol, West Bengal.

Most of the code I ship lives in private repos, but the products don't: an **invoice portal** that takes Razorpay payments, **The Daily Brief** — which runs every Cloudflare mailbox you own, with inboxes, aliases, forwarding and templates in one place — and the writing platform behind **[itsabhinaba.in](https://itsabhinaba.in)**. What I can show you is below: a search engine that explains its own ranking, and a GST credit engine that shows its work.

The other half of the work is writing. In 2026 I was named one of the **Super 100 winners of Project Veer Gatha 5.0** — a 19.2 million participant competition — for a poem written for Captain Manoj Kumar Pandey, PVC.

- **Currently** — shipping in public, learning how agents actually fail, writing at 3AM.
- **Open to** — open source, hard backend problems, and people who argue about the last 10%.

## Selected work

Three builds that show how I think. All three are public.

<a href="https://github.com/abhinaba75/mini-search-engine">
  <img src="assets/work-01.svg" alt="01 — Mini Search Engine. Open source, MIT. An explainable full-text search engine for your own files. Python, SQLite FTS5, BM25, FastAPI. Live at minisearch.itsabhinaba.in." />
</a>

<sub><strong>Mini Search Engine</strong> — explainable full-text search over your own files. &nbsp;·&nbsp; <a href="https://github.com/abhinaba75/mini-search-engine">Repository</a> &nbsp;·&nbsp; <a href="https://minisearch.itsabhinaba.in">Live site</a> &nbsp;·&nbsp; MIT</sub>

<a href="https://github.com/abhinaba75/gst-recon-agent">
  <img src="assets/work-02.svg" alt="02 — Recon-Agent, built for AWS First Commit 2026. A GST input tax credit reconciliation engine with an audited WhatsApp recovery agent. React 19, FastAPI, DynamoDB, WhatsApp A2A." />
</a>

<sub><strong>Recon-Agent</strong> — GST credit reconciliation, down to the supplier it chases. &nbsp;·&nbsp; <a href="https://github.com/abhinaba75/gst-recon-agent">Repository</a> &nbsp;·&nbsp; AWS First Commit 2026</sub>

<a href="https://github.com/abhinaba75/b2b-vendor-onboarding-compliance-ojt-sem1-pst">
  <img src="assets/work-03.svg" alt="03 — Vendor Compliance Portal, a team build with Mohd. Maaz Khan. A four-tier onboarding and compliance platform where Abhinaba owned the state engine, auth and RBAC. Vanilla JS, Firebase Auth, Chart.js, LocalDB." />
</a>

<sub><strong>Vendor Compliance Portal</strong> — four tiers of onboarding, one state machine I owned. &nbsp;·&nbsp; <a href="https://github.com/abhinaba75/b2b-vendor-onboarding-compliance-ojt-sem1-pst">Repository</a> &nbsp;·&nbsp; <a href="https://b2b-vendor-onboarding-compliance-oj.vercel.app">Live demo</a> &nbsp;·&nbsp; With Mohd. Maaz Khan</sub>

Everything else — forks, experiments, and the work that stays private — is on the [repositories tab](https://github.com/abhinaba75?tab=repositories).

<details>
<summary><strong>What is actually inside them</strong></summary>

<br />

**Mini Search Engine** — point it at a folder, index it, search with words, `"exact phrases"` and `-exclusions`. Every hit carries an escaped preview and a *why this ranked* panel with the real tf, df, IDF and BM25 numbers. One SQLite file, no daemon, plus native desktop builds for macOS, Windows and Linux.

**Recon-Agent** — a deterministic match pass plus a semantic fallback, a tiered router that records why each invoice pair was accepted or rejected, and an A2A recovery agent that drafts Rule 88D notices and dispatches them over WhatsApp or email. Every attempt — delivered, simulated or failed — becomes a DynamoDB audit row. The dashboard renders a snapshot exported from a real engine run, never a fabricated one.

**Vendor Compliance Portal** — a Super Admin → Operations Admin → Procurement Manager → Vendor chain with partitioned local storage, a hand-written RBAC guard, audit trails and expiration maths. Built with Mohd. Maaz Khan, who owned the interface; I owned the state machine.

</details>

## Running in production

<img src="assets/live.svg" alt="Three live properties: PAY, an invoice and payment portal; MAIL, The Daily Brief, a Cloudflare mail client; and SITE, a writer's home." />

<p align="center">
  <a href="https://pay.itsabhinaba.in"><code>pay.itsabhinaba.in</code></a> &nbsp;·&nbsp;
  <a href="https://email.itsabhinaba.in"><code>email.itsabhinaba.in</code></a> &nbsp;·&nbsp;
  <a href="https://itsabhinaba.in"><code>itsabhinaba.in</code></a>
</p>

## The toolkit

<img src="assets/toolkit.svg" alt="The toolkit in three layers. Languages: Python, TypeScript, JavaScript, Go. Product: React, Node, FastAPI, Tailwind. Infrastructure: AWS, Bedrock, Cloudflare, Docker, SQLite, Git." />

I pick boring tools for the spine — Python, TypeScript, SQLite, plain HTTP — and sharp ones at the edges: Bedrock and Strands when a model has to reason, Cloudflare Workers when latency is the feature, Docker when "it works on my machine" stops being funny.

## Off-screen

<img src="assets/quote.svg" alt="“I debug code at 2AM and write poetry at 3AM.” — Abhinaba Das" />

## Find me

<p align="center">
  <a href="https://github.com/abhinaba75">GitHub</a> &nbsp;·&nbsp;
  <a href="https://x.com/abhinaba_75">X</a> &nbsp;·&nbsp;
  <a href="https://instagram.com/notabhinaba.75">Instagram</a> &nbsp;·&nbsp;
  <a href="https://orcid.org/0009-0004-9784-2948">ORCID</a> &nbsp;·&nbsp;
  <a href="https://itsabhinaba.in">itsabhinaba.in</a> &nbsp;·&nbsp;
  <a href="mailto:hi@itsabhinaba.in">hi@itsabhinaba.in</a>
</p>

<img src="assets/footer.svg" alt="Let's build the thing. E075, Asansol, India, 2026. Hand-built, no templates." />

<details>
<summary>Colophon</summary>

<br />

Every graphic on this page is hand-built SVG, generated from [`scripts/generate-assets.mjs`](scripts/generate-assets.mjs) — one module per composition in [`scripts/scenes`](scripts/scenes) — and committed to this repository. No badge services, no stat-card APIs, no tracking pixels — the page has no outside dependency that can rate-limit, rebrand or disappear.

The type is Anton, Instrument Serif and DM Mono, converted to outlines so it renders identically on every machine. All motion is CSS inside each SVG and switches off under `prefers-reduced-motion`.

```bash
npm ci                        # once, from the committed lockfile
bash scripts/fetch-fonts.sh   # OFL fonts, needed only to regenerate
npm run assets                # rebuild assets/*.svg
npm run preview               # read the page locally at http://localhost:4173
```

</details>
