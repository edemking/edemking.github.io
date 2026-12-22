import type { CaseStudy } from "../types";

/**
 * Case studies. A study is published only when `approval` is filled in.
 * Until then it is a draft: it has no page, no sitemap entry and no link
 * anywhere on the site.
 *
 * Preview drafts locally with:  SHOW_DRAFTS=1 npm run dev
 *
 * Content rules: no client names other than the product's own, no real
 * people, figures, screenshots or data. Demos use src/content/demo-data/.
 */
/** Confirmed by David on 22 December 2026, for all three products. */
const ROLE = "Contractor. All design and engineering, on my own";

export const caseStudies: CaseStudy[] = [
  {
    slug: "gtd",
    title: "GTD",
    tagline: "A property marketplace where you can compare real offers and see the unit you mean",
    question: "Can someone understand a property before visiting it?",
    intro: [
      "A property listing can tell someone the price, location and number of bedrooms. It is considerably harder to communicate how a development fits together, where a particular plot sits or what moving through the space might feel like.",
      "GTD explores how a conventional property marketplace and an interactive 3D environment can work together to answer those questions.",
    ],
    seoTitle: "Interactive 3D Property Marketplace in Ghana · GTD",
    summary:
      "A property marketplace for buyers and renters in Ghana and the developers who build for them. Visitors compare buy, rent and lease terms, pick a specific unit on a site plan and request a viewing without creating an account.",
    kind: "Property marketplace",
    stage: "In development",
    year: "2026",
    role: ROLE,
    stack: ["Laravel 13", "Inertia.js", "React 19", "TypeScript", "three.js", "Playwright"],
    simulator: "gtd",
    approval: { approvedBy: "David Edem Ndanu", date: "2026-12-21", record: "Approved by David in the portfolio session on 21 December 2026." },
  },
  {
    slug: "modnod-erp",
    title: "ModNod ERP",
    tagline: "One business platform, only the modules you need",
    question: "How do you simplify a sale without simplifying the business behind it?",
    intro: [
      "A sale at a factory's shop counter touches stock, payment and the accounts. The person serving the customer needs to finish it quickly. The business needs to know where the goods came from, how they were paid for and what the books now say.",
      "ModNod ERP keeps those two needs apart: a counter built for one job, and modules that carry the consequences behind it.",
    ],
    seoTitle: "ModNod ERP · Manufacturing and Inventory Software",
    summary:
      "A modular ERP for companies that make goods, sell them, hold stock and keep accounts. A client turns on only the modules it needs, and the interface keeps each step of a factory's day recognisable to the person doing it.",
    kind: "Modular ERP",
    // Confirmed by David on 22 December 2026. The business is not named.
    stage: "In use by a business",
    year: "2026",
    role: ROLE,
    stack: ["Laravel 13", "Inertia.js", "React 18", "TypeScript", "Tailwind CSS", "shadcn/ui", "MySQL"],
    simulator: "modnod",
    approval: { approvedBy: "David Edem Ndanu", date: "2026-12-21", record: "Approved by David in the portfolio session on 21 December 2026." },
  },
  {
    slug: "flexaurine",
    title: "Flexaurine",
    tagline: "Designing the journey from event discovery to attendance",
    question: "How does someone get from finding an event to actually being there?",
    intro: [
      "Finding an event is only the beginning. People also need to know who is organising it, where their ticket comes from and what happens when they arrive.",
      "Flexaurine brings those moments together across a website and mobile application, with a shared account connecting discovery, registration and attendance.",
    ],
    seoTitle: "Flexaurine · Event Discovery and Mobile Ticketing",
    summary:
      "A Europe-first app and website for events and communities. Every listing says who runs it, membership is reversible, and a passport stamp is added only after the door check, not when a place is reserved.",
    kind: "Events and communities app",
    stage: "Working prototype",
    year: "2026",
    role: ROLE,
    stack: ["Expo (React Native)", "Laravel", "PostgreSQL", "TypeScript"],
    simulator: "flexaurine",
    approval: { approvedBy: "David Edem Ndanu", date: "2026-12-21", record: "Approved by David in the portfolio session on 21 December 2026." },
  },
];
