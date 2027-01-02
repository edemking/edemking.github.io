import type { CaseStudy } from "../types";

/**
 * Case studies, in the order they appear. One with `published: false` has no
 * page, link or sitemap entry; preview it with SHOW_DRAFTS=1 npm run dev.
 */
const ROLE = "Sole designer and engineer, on contract";

export const caseStudies: CaseStudy[] = [
  {
    slug: "gtd",
    title: "GTD",
    tagline: "Compare what developers offer, then find the unit on the site plan",
    question: "Can someone understand a property before visiting it?",
    intro: [
      "A property listing can tell someone the price, location and number of bedrooms. It is much harder to show how a development fits together, where a particular plot sits or what moving through the space might feel like.",
      "GTD puts an ordinary property marketplace and an interactive 3D environment on the same website, so a visitor can do both.",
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
    published: true,
  },
  {
    slug: "modnod-erp",
    title: "ModNod ERP",
    tagline: "One business platform, only the modules you need",
    question: "How do you simplify a sale without simplifying the business behind it?",
    intro: [
      "A sale at a factory's shop counter touches stock, payment and the accounts. The person serving the customer needs to finish it quickly. The business needs to know where the goods came from, how they were paid for and what the books now say.",
      "In ModNod ERP the counter does one job. The stock, payment and accounting records are updated behind it.",
    ],
    seoTitle: "ModNod ERP · Manufacturing and Inventory Software",
    summary:
      "A modular ERP for companies that make goods, sell them, hold stock and keep accounts. A client turns on only the modules it needs, and the interface keeps each step of a factory's day recognisable to the person doing it.",
    kind: "Modular ERP",
    stage: "In use by a business",
    year: "2024 to 2026",
    role: ROLE,
    stack: ["Laravel 13", "Inertia.js", "React 18", "TypeScript", "Tailwind CSS", "shadcn/ui", "MySQL"],
    simulator: "modnod",
    published: true,
  },
  {
    slug: "flexaurine",
    title: "Flexaurine",
    tagline: "Events and communities, on the web and on your phone",
    question: "How does someone get from finding an event to actually being there?",
    intro: [
      "Once someone has found an event, they still need to know who is organising it, where their ticket comes from and what happens when they arrive.",
      "Flexaurine covers all of that with a website and a mobile app that share one account.",
    ],
    seoTitle: "Flexaurine · Event Discovery and Mobile Ticketing",
    summary:
      "A Europe-first app and website for events and communities. Every listing says who runs it, membership is reversible, and a passport stamp is added only after the door check.",
    kind: "Events and communities app",
    stage: "Working prototype",
    year: "2026",
    role: ROLE,
    stack: ["Expo (React Native)", "Laravel", "PostgreSQL", "TypeScript"],
    simulator: "flexaurine",
    published: true,
  },
  {
    slug: "claims-intelligence",
    title: "Claims Intelligence",
    tagline: "A claims review system that shows its working",
    question: "How does a committee get from a question to an answer it can trust?",
    intro: [
      "When a borrower dies or can no longer work, someone has to record a claim, check the evidence and bring it to a committee. The committee then has wider questions. Where are claims coming from? How long do people wait before reporting?",
      "Claims Intelligence handles the casework and answers those questions. I built both versions of it for a public institution in Ghana, which I have not named here.",
    ],
    seoTitle: "Claims Review and Analytics Software · Case Study",
    summary:
      "A claims review and reporting system for a public institution in Ghana. Staff record claims and evidence, and committee members use ready-made reports, a guided analysis or a map of Ghana to answer their own questions. Every screen shown uses made-up records.",
    kind: "Claims review and analytics",
    stage: "Working demonstration",
    year: "2020 to 2026, now version 2",
    role: ROLE,
    stack: ["Laravel 13", "Inertia.js", "React 19", "TypeScript", "Tailwind CSS", "three.js", "ECharts", "MariaDB", "Playwright"],
    simulator: "claims",
    published: true,
  },
  {
    slug: "ongrounds",
    title: "OnGrounds",
    tagline: "Stand on a plot, and see what is really there",
    question: "Can a buyer tell what is there today from what is only planned?",
    intro: [
      "A site plan can draw every road and home in the same ink. A road that is open today and a road that may open in five years can look exactly alike.",
      "OnGrounds turns a developer's plan into a 3D place a buyer can stand in. One switch moves between the estate as it is today and the estate as planned.",
    ],
    seoTitle: "OnGrounds · See a Site Plan in 3D Before You Buy",
    summary:
      "A browser tool that turns a property developer's site plan into a 3D place a buyer can stand in, keeping what exists today apart from what is only planned. Buyers walk around a plot and take a checklist to the site visit. Someone building a home can plan it stage by stage against the money they have. It is a working prototype with a made-up example estate, and it has not been tested with buyers.",
    kind: "Property planning tool",
    stage: "Working prototype",
    year: "2026",
    role: "Sole designer and engineer, my own project",
    stack: ["JavaScript", "WebGL 2", "Canvas 2D"],
    simulator: "ongrounds",
    published: true,
  },
];
