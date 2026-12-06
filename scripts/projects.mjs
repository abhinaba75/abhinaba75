// The only place project facts live in the generator.
//
// Card copy, the live strip and the artwork are rendered from these records, so
// the artwork and the prose cannot disagree. README.MD repeats the pitches in
// its captions by hand — keep those in sync when you edit here.

export const projects = [
  {
    index: 1,
    tag: "OPEN SOURCE / MIT",
    title: "MINI SEARCH ENGINE",
    pitch: "Explainable full-text search over your own files.",
    chips: ["PYTHON", "SQLITE FTS5", "BM25", "FASTAPI"],
    link: "minisearch.itsabhinaba.in",
    repo: "https://github.com/abhinaba75/mini-search-engine",
    live: "https://minisearch.itsabhinaba.in",
    art: "search",
  },
  {
    index: 2,
    tag: "AWS FIRST COMMIT 2026",
    title: "RECON-AGENT",
    pitch: "GST credit reconciliation, down to the supplier it chases.",
    chips: ["REACT 19", "FASTAPI", "DYNAMODB", "WHATSAPP A2A"],
    link: "github.com/abhinaba75/gst-recon-agent",
    repo: "https://github.com/abhinaba75/gst-recon-agent",
    live: null,
    art: "agent",
  },
  {
    index: 3,
    tag: "TEAM BUILD / SEM 1",
    title: "VENDOR COMPLIANCE PORTAL",
    pitch: "Four tiers of onboarding, one state machine I owned.",
    chips: ["VANILLA JS", "FIREBASE AUTH", "CHART.JS", "LOCALDB"],
    link: "github.com/abhinaba75/b2b-vendor-onboarding-compliance-ojt-sem1-pst",
    repo: "https://github.com/abhinaba75/b2b-vendor-onboarding-compliance-ojt-sem1-pst",
    live: "https://b2b-vendor-onboarding-compliance-oj.vercel.app",
    art: "portal",
  },
];

// Labels match the live sites' own words, not the old profile copy.
export const liveProperties = [
  {
    n: "01",
    name: "PAY",
    tag: "INVOICE PORTAL",
    url: "pay.itsabhinaba.in",
    href: "https://pay.itsabhinaba.in",
  },
  {
    n: "02",
    name: "MAIL",
    tag: "CLOUDFLARE MAIL",
    url: "email.itsabhinaba.in",
    href: "https://email.itsabhinaba.in",
  },
  {
    n: "03",
    name: "SITE",
    tag: "WRITER'S HOME",
    url: "itsabhinaba.in",
    href: "https://itsabhinaba.in",
  },
];
