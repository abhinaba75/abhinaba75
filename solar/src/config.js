// Everything the cards say about Abhinaba that GitHub can't tell me.
// Numbers, repositories, languages and contribution counts are fetched live.

export const USER = "abhinaba75";
export const SITE = "itsabhinaba.in";
export const SCHOOL = "Polaris School of Technology";
export const AVATAR = "https://avatars.githubusercontent.com/u/220848672?v=4&s=320";

// The three repositories the moons card tells a story about, best first.
// Any other public repository of his can fill the remaining slots.
export const PROJECT_ORDER = [
  "mini-search-engine",
  "gst-recon-agent",
  "b2b-vendor-onboarding-compliance-ojt-sem1-pst",
];

export const PROJECT_COPY = {
  "mini-search-engine":
    "A search engine that shows its work: BM25 over SQLite FTS5, with the scores on every result.",
  "gst-recon-agent":
    "Multi-agent GST input-credit reconciliation, wired to AWS Bedrock.",
  "b2b-vendor-onboarding-compliance-ojt-sem1-pst":
    "Vendor onboarding moved off email into a tiered compliance dashboard.",
};

export const LANGUAGES = {
  Python: { color: "#3776AB", ink: "#FFFFFF", icon: "python" },
  TypeScript: { color: "#3178C6", ink: "#FFFFFF", icon: "typescript" },
  JavaScript: { color: "#F7DF1E", ink: "#0B0F1E", icon: "javascript" },
  HTML: { color: "#E34F26", ink: "#FFFFFF", icon: "html" },
  CSS: { color: "#663399", ink: "#FFFFFF", icon: "css" },
};

export const FALLBACK_LANGUAGE = { color: "#3C4E75", ink: "#FFFFFF", icon: null };

// One layout table for both tiers, measured off the artwork this replaces.
export const TIER = {
  desk: {
    w: 1400,
    pad: 56,
    hero: 760,
    sun: 400,
    moons: 478,
    planets: 497,
    orbit: 428,
    label: { size: 19, ls: 2.6 },
    headerY: 62,
    footerY: 726,
    heroScene: {
      cx: 700,
      cy: 380,
      avatar: 76,
      tile: 56,
      icon: 32,
      name: 26,
      pct: 18,
      labelGap: 80,
      // angle (deg, y down) and radius per language rank
      slots: [
        [18.7, 312],
        [160.4, 297],
        [-135.8, 244],
        [-44.2, 244],
        [-10.3, 429],
      ],
    },
    sunCard: {
      titleY: 176,
      title: 76,
      bodyY: 246,
      body: 27,
      bodyLH: 39,
      bodyWidth: 1240,
      metaY: 336,
      meta: 20,
      avatarX: 1230,
      avatarY: 200,
      avatar: 82,
    },
    moonsCard: {
      top: 100,
      height: 320,
      gap: 20,
      pad: 28,
      labelY: 154,
      label: 16,
      titleY: 222,
      title: 27,
      bodyY: 265,
      body: 22,
      bodyLH: 34,
      metaY: 381,
      meta: 17,
      icon: 30,
    },
    planetsCard: {
      firstY: 136,
      rowH: 70.5,
      tile: 44,
      tileX: 56,
      nameX: 128,
      name: 26,
      barX: 389,
      barW: 806,
      barH: 22,
      pctX: 1344,
      pct: 22,
    },
    orbitCard: {
      gridX: 56,
      gridY: 104,
      cell: 28,
      gap: 5,
      radius: 7,
      captionY: 371,
      caption: 20,
      statsX: 1015,
      statLabelY: [76, 189, 302],
      statValueY: [131, 244, 357],
      statLabel: 16,
      statValue: 44,
      statUnit: 21,
    },
  },
  phone: {
    w: 700,
    pad: 40,
    hero: 800,
    sun: 519,
    moons: 1024,
    planets: 477,
    orbit: 447,
    label: { size: 18, ls: 2.4 },
    headerY: 58,
    footerY: 758,
    heroScene: {
      cx: 350,
      cy: 380,
      avatar: 62,
      tile: 50,
      icon: 28,
      name: 26,
      pct: 18,
      labelGap: 75,
      slots: [
        [-90, 215],
        [-13, 241],
        [56, 252],
        [124, 241],
        [193, 241],
      ],
    },
    sunCard: {
      titleY: 210,
      title: 56,
      bodyY: 262,
      body: 26,
      bodyLH: 36,
      bodyWidth: 620,
      metaY: 410,
      meta: 20,
      avatarX: 620,
      avatarY: 91,
      avatar: 48,
    },
    moonsCard: {
      top: 114,
      height: 276,
      gap: 18,
      pad: 28,
      labelY: 154,
      label: 16,
      titleY: 202,
      title: 32,
      bodyY: 236,
      body: 22,
      bodyLH: 31,
      metaY: 350,
      meta: 17,
      icon: 28,
    },
    planetsCard: {
      firstY: 152,
      rowH: 64,
      tile: 40,
      tileX: 40,
      nameX: 88,
      name: 24,
      barX: 278,
      barW: 312,
      barH: 20,
      pctX: 660,
      pct: 20,
    },
    orbitCard: {
      gridX: 40,
      gridY: 104,
      cell: 20,
      gap: 4,
      radius: 5,
      captionY: 308,
      caption: 18,
      statsX: 40,
      statX: [40, 300, 545],
      statLabelY: 348,
      statValueY: 394,
      statUnitY: 420,
      statLabel: 15,
      statValue: 36,
      statUnit: 18,
    },
  },
};
