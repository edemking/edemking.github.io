import type { Project } from "./types";

/** Projects page introduction. */
export const projectsIntro =
  "These are some of the systems, websites and interactive experiences I've worked on. I designed and built the four products on my own, as the contractor.";

/**
 * Selected work. Order here is the order on the site; `featured` ones
 * also appear on the homepage. Keep descriptions to what David has
 * confirmed and what each public page shows: no launch status, metrics,
 * client names. David confirmed on 22 December 2026 that he designed and
 * built GTD, ModNod and Flexaurine alone, as the contractor, and on
 * 23 December 2026 the same for Claims Intelligence; for the
 * websites, say nothing about who did what until he confirms it.
 */
export const projects: Project[] = [
  {
    slug: "gtd",
    title: "GTD",
    caption: "Browsing homes to buy, rent or lease",
    description:
      "A property marketplace for Ghana where people browse homes to buy, rent or lease, and can explore a development in 3D before choosing a listing.",
    category: "Property marketplace",
    group: "product",
    url: "https://gtd.devedem.com",
    image: { src: "/img/gtd-property-marketplace.webp", alt: "GTD Experience Center, a 3D room with a hologram table and project listings", width: 1920, height: 1200 },
    featured: true,
  },
  {
    slug: "modnod-erp",
    title: "ModNod ERP",
    caption: "Running sales, stock and accounts in one place",
    description:
      "Modular business software that brings sales, stock and accounts into one platform, so each company switches on only the modules it needs.",
    category: "Business software",
    group: "product",
    url: "https://erp.devedem.com",
    signInOnly: true,
    image: { src: "/img/work/modnod/pos-cart.webp", alt: "ModNod point of sale with an item in the cart, Cash and MoMo payment choices and the amount due", width: 1600, height: 1000 },
    featured: true,
  },
  {
    slug: "flexaurine",
    title: "Flexaurine",
    caption: "Finding events and communities",
    description:
      "Events and communities across web and mobile: find a night out, join a community and keep a digital passport of the events you attend.",
    category: "Events and communities",
    group: "product",
    url: "https://flex.devedem.com",
    image: { src: "/img/work/flexaurine/web-lobby-night.webp", alt: "Flexaurine homepage at night: a round lobby with neon arches opening onto a games room, a dance floor and a food market", width: 1600, height: 1000 },
    featured: true,
  },
  {
    slug: "claims-intelligence",
    title: "Claims Intelligence",
    caption: "Answering a committee's questions about claims",
    description:
      "Claims review and reporting for a public institution in Ghana. Staff record and review claims, and a committee can ask where, when and why without writing a query.",
    category: "Claims review and analytics",
    group: "product",
    // The product opens on a staff sign-in, so the case study is the public page.
    url: "https://devedem.com/work/claims-intelligence",
    signInOnly: true,
    image: { src: "/img/work/claims/map-amounts.webp", alt: "Claims Intelligence map of Ghana with a recorded amount standing on each region and a national summary beside it", width: 1600, height: 1000 },
    featured: true,
  },
  {
    slug: "diba-delight",
    title: "Diba Delight",
    caption: "Choosing chocolate and placing an order",
    description: "An online shop for a Ghanaian chocolate brand, where visitors explore the range and place an order.",
    category: "E-commerce",
    group: "website",
    url: "https://foods.wearediba.com",
    image: { src: "/img/diba-chocolate-website.webp", alt: "Diba Delight chocolate website homepage", width: 1484, height: 727 },
    preview: { src: "/previews/diba_foods.webp", background: "#6E5039" },
  },
  {
    slug: "dwellys",
    title: "Dwellys",
    caption: "Finding or listing a property by video",
    description: "A property listing website where owners show homes, apartments and land on video, and visitors browse what is for sale, to rent or to short let.",
    category: "Property listings",
    group: "website",
    url: "https://dwellys.com",
    image: { src: "/img/dwellys-website.webp", alt: "Dwellys website homepage, with a property search over a video of a living room", width: 1600, height: 1000 },
  },
  {
    slug: "gb-hub-africa",
    title: "GB Hub Africa",
    caption: "Finding an innovation programme",
    description: "Innovation programmes and entrepreneurial opportunities from across Africa, gathered in one place to discover.",
    category: "Innovation platform",
    group: "website",
    url: "https://gb-hub-africa.vercel.app",
    image: { src: "/img/gb-hub-africa-website.webp", alt: "GB Hub Africa website homepage", width: 1920, height: 1105 },
  },
  {
    slug: "top-star-shipping",
    title: "Top Star Shipping",
    caption: "Understanding shipping services and enquiring",
    description: "Shipping services explained plainly, with a direct route for prospective customers to enquire about what they need.",
    category: "Logistics",
    group: "website",
    url: "https://topstarshippingweb.vercel.app",
    image: { src: "/img/top-star-shipping-website.webp", alt: "Top Star Shipping website homepage", width: 1920, height: 1104 },
  },
  {
    slug: "ulani",
    title: "Ulani",
    caption: "Exploring an art collective's work",
    description: "A digital home for an art collective, with room for visitors to explore the group's work.",
    category: "Arts and culture",
    group: "website",
    url: "https://ulani-website.vercel.app",
    image: { src: "/img/ulani-website.webp", alt: "Ulani Art Group website homepage", width: 678, height: 384 },
    preview: { src: "/previews/ulani.webp", background: "#262526" },
  },
  {
    slug: "alfield-engineering",
    title: "Alfield Engineering",
    caption: "Presenting engineering capabilities",
    description: "The company's engineering capabilities, set out for prospective business clients.",
    category: "Engineering services",
    group: "website",
    url: "https://alfieldeng.com",
    image: { src: "/img/alfield-website.webp", alt: "Alfield Engineering website homepage", width: 688, height: 392 },
  },
  {
    slug: "governor",
    title: "Governor",
    caption: "Exploring a designer's creative work",
    description: "Governor's visual direction, translated into a responsive portfolio of his design work.",
    category: "Creative portfolio",
    group: "website",
    url: "https://degovernor.com",
    image: { src: "/img/governor-website.webp", alt: "Governor Elias Okorno portfolio website homepage", width: 668, height: 374 },
    preview: { src: "/previews/governor.webp", background: "#242A28" },
  },
  {
    slug: "indigin",
    title: "Indigin",
    caption: "Introducing a group's businesses and property",
    description: "A corporate website introducing the group's businesses, services and property interests.",
    category: "Real estate",
    group: "website",
    url: "https://indigin.com.gh",
    image: { src: "/img/indigin-website.webp", alt: "Indigin Group real estate website homepage", width: 678, height: 385 },
    preview: { src: "/previews/indigin.webp", background: "#113056" },
  },
];
