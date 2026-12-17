import type { CaseStudy } from "../types";

/**
 * Case studies. A study is published only when `approval` is filled in
 * with the client's written approval. Until then it is a draft: it has no
 * page, no sitemap entry and no link anywhere on the site.
 *
 * Preview drafts locally with:  SHOW_DRAFTS=1 npm run dev
 *
 * Content rules: no client names other than the product's own, no real
 * people, figures, screenshots or data. Demos use src/content/demo-data/.
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: "gtd",
    title: "GTD",
    tagline: "A property marketplace where you can compare real offers and see the unit you mean",
    summary:
      "A property marketplace for buyers and renters in Ghana and the developers who build for them. Visitors compare buy, rent and lease terms, pick a specific unit on a site plan and request a viewing without creating an account.",
    kind: "Property marketplace",
    stage: "In development",
    year: "2026",
    stack: ["Laravel 13", "Inertia.js", "React 19", "TypeScript", "three.js", "Playwright"],
    simulator: "gtd",
    approval: null,
  },
  {
    slug: "modnod-erp",
    title: "ModNod ERP",
    tagline: "One business platform, only the modules you need",
    summary:
      "A modular ERP for companies that make goods, sell them, hold stock and keep accounts. A client turns on only the modules it needs, and the interface keeps each step of a factory's day recognisable to the person doing it.",
    kind: "Modular ERP",
    stage: "Production-ready",
    year: "2026",
    stack: ["Laravel 13", "Inertia.js", "React 18", "TypeScript", "Tailwind CSS", "shadcn/ui", "MySQL"],
    simulator: "modnod",
    approval: null,
  },
  {
    slug: "flexaurine",
    title: "Flexaurine",
    tagline: "Find a night, go with people who are already going, keep it on one account",
    summary:
      "A Europe-first app and website for events and communities. Every listing says who runs it, membership is reversible, and a passport stamp is added only after the door check, not when a place is reserved.",
    kind: "Events and communities app",
    stage: "First vertical slice",
    year: "2026",
    stack: ["Expo (React Native)", "Laravel", "PostgreSQL", "TypeScript"],
    simulator: "flexaurine",
    approval: null,
  },
];
