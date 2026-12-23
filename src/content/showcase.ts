import type { ProductShowcase } from "./types";

/**
 * Visual material for the flagship products. Every image is the
 * product's own portfolio capture, taken with fictional demonstration data
 * (ModNod: "Devedem Manufacturing"; Flexaurine: the demo member "Leo Brook";
 * GTD: the concept interior of its Experience Center). Ticket codes were
 * covered before capture. The Flexaurine website captures come from the live
 * site on 22 December 2026; its app screens date from 30 November 2026. Third-party developer material from GTD is not
 * used until the developers approve it. The Claims Intelligence captures come
 * from an isolated copy of its demonstration dataset on 23 December 2026, with
 * the institution's name and logo removed.
 */
export const showcases: ProductShowcase[] = [
  {
    slug: "gtd",
    personality: "spatial",
    line: "Exploring property before getting there.",
    hero: {
      src: "/img/work/gtd/experience-center.webp",
      alt: "The GTD Experience Center, a 3D showroom with a round hologram table, a curved screen and a sales and advisory area",
      width: 1920,
      height: 1080,
      caption: "The Experience Center, a concept interior you can walk through in the browser.",
    },
    portrait: {
      src: "/img/work/gtd/experience-center-portrait.webp",
      alt: "The GTD Experience Center seen on a phone, with the hologram table in the centre of the room",
      width: 720,
      height: 1280,
    },
    frames: [
      {
        src: "/img/gtd-property-marketplace.webp",
        alt: "GTD Experience Center with project listings beside the 3D room",
        width: 1920,
        height: 1200,
        caption: "Listings and the 3D room share one page.",
      },
    ],
  },
  {
    slug: "modnod-erp",
    personality: "operational",
    line: "From the factory floor to the sales counter.",
    hero: {
      src: "/img/work/modnod/pos-cart.webp",
      alt: "ModNod point of sale with groundnut paste in the cart, a low stock warning, Cash and MoMo payment choices and the amount due",
      width: 1600,
      height: 1000,
      caption: "The counter: one job, the amount due always in view.",
    },
    portrait: {
      src: "/img/work/modnod/mobile-pos.webp",
      alt: "ModNod point of sale on a phone, with today's sales, the shift and an Open shift button stacked",
      width: 600,
      height: 1298,
    },
    frames: [
      {
        src: "/img/work/modnod/production-not-recorded.webp",
        alt: "An in-progress production run in ModNod showing Not recorded for output and materials that nobody has entered yet",
        width: 1600,
        height: 1000,
        caption: "Production: a quantity nobody has entered reads Not recorded, never 0.",
      },
      {
        src: "/img/work/modnod/inventory-by-place.webp",
        alt: "ModNod finished goods inventory, with stock split into warehouse, shop and truck columns",
        width: 1600,
        height: 1000,
        caption: "Inventory: stock is always in a named place.",
      },
      {
        src: "/img/work/modnod/pos-cart.webp",
        alt: "ModNod point of sale with an item in the cart and the payment column",
        width: 1600,
        height: 1000,
        caption: "Counter: Cash and MoMo are equal choices.",
      },
      {
        src: "/img/work/modnod/receipt.webp",
        alt: "A completed ModNod sale receipt naming the item, teller, customer and stock location",
        width: 1600,
        height: 1000,
        caption: "Receipt: the sale names where the goods came from.",
      },
    ],
  },
  {
    slug: "flexaurine",
    personality: "social",
    line: "From discovering an event to being there.",
    hero: {
      src: "/img/work/flexaurine/web-lobby-night.webp",
      alt: "Flexaurine homepage at night: a round red lobby with neon arches opening onto a games room, a dance floor and a food market",
      width: 1600,
      height: 1000,
      caption: "The homepage opens in a lobby. Each door leads to a different kind of night.",
    },
    portrait: {
      src: "/img/work/flexaurine/web-phone-night.webp",
      alt: "Flexaurine homepage on a phone, facing the Nightlife door, with buttons to explore events or find a community",
      width: 540,
      height: 1169,
    },
    frames: [
      {
        src: "/img/work/flexaurine/phone-events.webp",
        alt: "Flexaurine app events list with event cards and prices",
        width: 540,
        height: 1174,
        caption: "Discover",
      },
      {
        src: "/img/work/flexaurine/phone-event.webp",
        alt: "Flexaurine event page for Canal Frequency with an ownership badge, date, price and a Get tickets button",
        width: 540,
        height: 1174,
        caption: "Who runs it",
      },
      {
        src: "/img/work/flexaurine/phone-reserve.webp",
        alt: "Flexaurine reserve screen explaining that a ticket is issued only after payment is verified",
        width: 540,
        height: 1174,
        caption: "Reserve",
      },
      {
        src: "/img/work/flexaurine/phone-ticket.webp",
        alt: "A Flexaurine ticket marked Checked in, with its code covered",
        width: 540,
        height: 1174,
        caption: "Ticket",
      },
      {
        src: "/img/work/flexaurine/phone-passport.webp",
        alt: "Flexaurine passport with a flex score of 3 and yellow stamps for events attended",
        width: 540,
        height: 1174,
        caption: "Passport",
      },
    ],
    web: [
      {
        src: "/img/work/flexaurine/web-door-open.webp",
        alt: "The Nightlife door opened in place, listing three upcoming nights in Amsterdam, Barcelona and London with a Step in button",
        width: 1600,
        height: 1000,
        caption: "Press a door and it answers with its next nights.",
      },
      {
        src: "/img/work/flexaurine/web-lobby-day.webp",
        alt: "The same lobby in Day Vibe, with bright walls, paper signs above the doors and a torn paper edge",
        width: 1600,
        height: 1000,
        caption: "Day Vibe: the same lobby, in paper instead of neon.",
      },
    ],
    stages: [
      {
        date: "8 November",
        title: "Words first",
        body: "The first public page was a question, a short paragraph and a sign-in link. That week's work was underneath: who sells a ticket, when it is issued, and how to say that an event is hosted by someone else.",
        image: {
          src: "/img/work/flexaurine/stage-1-words.webp",
          alt: "A plain cream page with the headline What's your flex, one paragraph and an operator sign-in link",
          width: 1213,
          height: 758,
        },
      },
      {
        date: "10 November",
        title: "A poster with nobody on it",
        body: "The site gained its poster type, its pink and a dark opening screen. It was clear, and a little empty. There were no licensed photographs yet, and I did not want to invent pictures of nights that never happened, so the space stayed empty.",
        image: {
          src: "/img/work/flexaurine/stage-2-poster.webp",
          alt: "A near-black homepage with one pink diagonal shape and the headline What's your flex",
          width: 1440,
          height: 900,
        },
      },
      {
        date: "Late November",
        title: "Paper, stickers and people",
        body: "A new brand direction, Playful culture in motion, brought torn paper, drawn marks and a collage of friends. The site felt social for the first time. Choosing what kind of night you wanted still sat further down the page.",
        image: {
          src: "/img/work/flexaurine/web-hero.webp",
          alt: "A cream collage homepage with a group of laughing friends, drawn stickers and the headline Playful culture in motion",
          width: 1600,
          height: 1000,
        },
      },
      {
        date: "8 December",
        title: "Categories become doors",
        body: "The client shared concept images of an entertainment hall with glowing doors. I started with the lightest version of that idea: four drawn doors partway down the page, each an ordinary link to the event list, usable from a keyboard and with motion turned off.",
        image: {
          src: "/img/work/flexaurine/stage-4-doors.webp",
          alt: "A section titled Find your kind of fun with four illustrated arched doors for music, games, nightlife and food",
          width: 1440,
          height: 872,
        },
      },
      {
        date: "9 December",
        title: "The doors move to the front",
        body: "Next, the doors became the first thing you see, standing in a hall with a floor and coloured light. The idea was right, but it was a flat view of four choices, and the product had nine.",
        image: {
          src: "/img/work/flexaurine/stage-5-hall.webp",
          alt: "A dark hall drawn in perspective with four neon-edged doors below the headline Find your people, find your flex",
          width: 1440,
          height: 900,
        },
      },
      {
        date: "21 December",
        title: "A lobby you can look around",
        body: "The homepage now opens inside a round lobby with nine doors. Drag to look around, press a door to see its next nights, then step in to the full list. Night is lit in neon. Day brings back the torn paper from November.",
        image: {
          src: "/img/work/flexaurine/web-lobby-night.webp",
          alt: "The current homepage: a round lobby with neon arches for games, nightlife and food",
          width: 1600,
          height: 1000,
        },
      },
    ],
  },
  {
    slug: "claims-intelligence",
    personality: "analytical",
    line: "From a question to an answer you can check.",
    hero: {
      src: "/img/work/claims/map-amounts.webp",
      alt: "A map of Ghana with a recorded amount standing on each of the 16 regions, and a national summary beside it",
      width: 1600,
      height: 1000,
      caption: "The map: one measure at a time, with what it does and does not mean written beside it. All records are made up.",
    },
    portrait: {
      src: "/img/work/claims/phone-map.webp",
      alt: "The map of Ghana on a phone, with a claim count on each region and one button for the summary",
      width: 600,
      height: 1298,
    },
    frames: [
      {
        src: "/img/work/claims/reports.webp",
        alt: "A list of ready-made reports, each with its name and the question it answers",
        width: 1600,
        height: 1000,
        caption: "Reports: each one is listed with the question it answers.",
      },
      {
        src: "/img/work/claims/studio.webp",
        alt: "A guided analysis at step four of four, with 1,416 claims split by status in a ring chart",
        width: 1600,
        height: 1000,
        caption: "Studio: four steps, one question at a time.",
      },
      {
        src: "/img/work/claims/map-amounts.webp",
        alt: "The map of Ghana with recorded amounts by region",
        width: 1600,
        height: 1000,
        caption: "Map: the same figures, by place.",
      },
      {
        src: "/img/work/claims/reporting-delay.webp",
        alt: "A bar chart of the days between an incident and its report, from under a year to more than five years",
        width: 1600,
        height: 1000,
        caption: "Detail: a report, with its period and rules stated above the chart.",
      },
    ],
  },
];

export const showcaseFor = (slug: string) => showcases.find((s) => s.slug === slug);
