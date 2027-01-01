import type { AboutContent, WorkLink } from "./types";

const GTD: WorkLink = { label: "GTD", href: "/work/gtd" };
const MODNOD: WorkLink = { label: "ModNod ERP", href: "/work/modnod-erp" };
const FLEX: WorkLink = { label: "Flexaurine", href: "/work/flexaurine" };
const CLAIMS: WorkLink = { label: "Claims Intelligence", href: "/work/claims-intelligence" };

/** About-page copy, also used for the FAQ schema. */
export const about: AboutContent = {
  intro: {
    lead: "I'm David Edem Ndanu, a senior software engineer from Ghana. I design and build the systems businesses run on. Most people online know me as Devedem.",
    body: [
      "I started building websites in 2018. Since then I've built software for micro-credit, manufacturing, real estate and events, and I now lead the teams that build it. I also spent seven months as a Chief Operating Officer, so I have seen operations from the inside.",
      "Working closely with the people who use those systems changed how I think about software. I became just as interested in why someone struggles with an interface as I was in the code behind it.",
      "That curiosity is now taking me further into interaction design, immersive computing and the relationship between people and intelligent systems.",
    ],
  },
  interlude: {
    title: "I bring to life what is not.",
    body: [
      "I still find it fascinating that something can begin as a conversation and eventually become software that people depend on every morning.",
      "I haven't quite gotten over that feeling. The dark never stays dark for long.",
    ],
  },
  exploring: [
    {
      id: "hci",
      title: "Human-computer interaction",
      question: "How do we design software for people who need to make important decisions quickly, sometimes with incomplete information?",
      invitation: "A good screen does some of the thinking for you. Time yourself and see how much.",
      links: [
        { label: "See it at the ModNod counter", href: "/work/modnod-erp" },
        { label: "Ask the map in Claims Intelligence", href: "/work/claims-intelligence#demo" },
      ],
    },
    {
      id: "immersive",
      title: "Immersive computing",
      question: "What can someone understand by moving through a virtual space that they might miss in a photograph or floor plan?",
      invitation: "Judge a bedroom from its floor plan. Then go and stand in it.",
      links: [{ label: "See it in GTD", href: "/work/gtd" }],
    },
    {
      id: "agency",
      title: "Human agency and AI",
      question: "As software becomes capable of acting on our behalf, how do we decide what it should be allowed to do?",
      invitation: "Give an assistant a spending limit, let it work, and see what gets past you.",
    },
  ],
  journey: [
    {
      organisation: "Indigin Group",
      role: "Lead Engineer",
      period: "2023 to present",
      body: "I lead development of enterprise applications across several businesses, working with the departments that use the software every day.",
    },
    {
      organisation: "Diba Marketing Partners",
      role: "Lead Engineer",
      period: "2024 to present",
      body: "I work with designers and developers to deliver digital platforms, online shops and business websites.",
    },
    {
      organisation: "Gemini Management Services",
      role: "Chief Operating Officer",
      period: "2022 to 2023",
      body: "I ran daily operations for two business lines and built the online shop for one of them, UrbanMall Ghana.",
    },
    {
      organisation: "Dogara Micro Credit",
      role: "Software Developer",
      period: "2021 to 2022",
      body: "I built the internal software staff used to manage loans, reconcile mobile money payments and keep customer records.",
    },
    {
      organisation: "Bitsweaver Limited",
      role: "Web Developer",
      period: "2018 to 2021",
      body: "I began my career building websites and learning how frontend and backend decisions affect one another.",
    },
  ],
  educationLine: "BSc in Information Technology, Accra Institute of Technology, 2018.",
  toolsIntro: "The languages, frameworks and platforms I work in.",
  tools: [
    {
      group: "Interface engineering",
      items: [
        "TypeScript",
        "React",
        "Next.js",
        "Vue",
        "Nuxt",
        "Tailwind CSS",
      ],
    },
    {
      group: "Backend and architecture",
      items: ["Laravel", "PHP", "Node.js", "Express"],
    },
    {
      group: "Mobile development",
      items: [
        "React Native",
        "Expo",
      ],
    },
    {
      group: "Immersive development",
      items: [
        "Three.js",
        "WebGL",
        "GSAP",
      ],
    },
    {
      group: "Data and infrastructure",
      items: ["MySQL", "MongoDB", "AWS", "NGINX", "GitHub Actions"],
    },
    {
      group: "Design and publishing",
      items: ["Figma", "Photoshop", "WordPress", "Custom CMS development"],
    },
  ],
  capabilities: [
    {
      id: "business",
      need: "Our stock never matches our books.",
      title: "Enterprise software",
      body: "I build the software a company runs on, with inventory, production, sales, payroll and reporting in one place. When something moves on the floor, the office can see it.",
      picture: "Crates arranged as a small business: a factory, a warehouse, a shop and the accounts, with goods and money moving between them.",
      link: MODNOD,
    },
    {
      id: "app",
      need: "I have an idea for an app.",
      title: "Web and mobile products",
      body: "I take it from the first sketch through design, development and release. Your customers get one account that works on the web and on their phone.",
      picture: "Crates arranged as a website and a phone, both showing the same thing at the same time.",
      link: FLEX,
    },
    {
      id: "space",
      need: "People need to see it to believe it.",
      title: "Interactive experiences",
      body: "I build websites and 3D spaces people can move through, so they understand what you're offering before they visit.",
      picture: "Crates arranged as a house, with lights coming on from room to room.",
      link: GTD,
    },
    {
      id: "data",
      need: "We have the figures but no answers.",
      title: "Data and visualisation",
      body: "I design screens that help people compare their options, spot a pattern and decide what to look at next.",
      picture: "Crates arranged as a bar chart that keeps changing, with the tallest bar picked out.",
      link: CLAIMS,
    },
  ],
  faq: [
    {
      question: "Can you work with our existing team?",
      answer:
        "Yes. I work with designers, developers and business teams, whether we're starting with an idea, an existing design or an established codebase.",
    },
    {
      question: "How do you approach a new software project?",
      answer:
        "I start by understanding who will use the software, what they need to accomplish and where the current process creates difficulty. That shapes the interface, technical architecture and development priorities.",
    },
    {
      question: "Do you work remotely?",
      answer:
        "I'm based in Ghana and have experience working remotely with development and creative teams. I'm open to discussing remote projects and collaborations.",
    },
  ],
};
