// Generates every SVG in /assets from code.
//
//   node scripts/generate-assets.mjs
//
// The artwork is deliberately self-hosted: no third-party stat cards, no remote
// images, no tracking pixels. Each SVG is a small, self-contained animation that
// GitHub can serve through its image proxy, and every string is converted to
// outlines so the typography is identical on every machine.
//
// Scenes live in ./scenes; shared canvas, palette and helpers in ./layout.mjs;
// project facts in ./projects.mjs.

import { mkdirSync } from "node:fs";
import { OUT } from "./layout.mjs";
import { projects } from "./projects.mjs";
import { hero } from "./scenes/hero.mjs";
import { ticker } from "./scenes/ticker.mjs";
import { workCard } from "./scenes/card.mjs";
import { liveRow } from "./scenes/live.mjs";
import { toolkit } from "./scenes/toolkit.mjs";
import { quote } from "./scenes/quote.mjs";
import { footer } from "./scenes/footer.mjs";

mkdirSync(OUT, { recursive: true });
console.log("writing assets/");
hero();
ticker();
for (const project of projects) workCard(project);
liveRow();
toolkit();
quote();
footer();
console.log("done.");
