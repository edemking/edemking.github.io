import type { AboutContent, WorkLink } from "./types";

const GTD: WorkLink = { label: "GTD", href: "/work/gtd" };
const MODNOD: WorkLink = { label: "ModNod ERP", href: "/work/modnod-erp" };
const FLEX: WorkLink = { label: "Flexaurine", href: "/work/flexaurine" };
const THIS_SITE: WorkLink = { label: "This website", href: "/" };

/**
 * About-page copy, also used for the FAQ schema. Every fact traces to
 * something David has confirmed. Journey entries name organisations only;
 * titles and dates stay in the CV until they are verified. Tool links
 * point only to products whose published stack includes the tool.
 */
export const about: AboutContent = {
  intro: {
    lead: "I'm David Edem Ndanu, a software engineer from Ghana. Most people online know me as Devedem.",
    body: [
      {
        label: "2018",
        text: "I started building websites in 2018. Over the years, my work grew into developing the systems businesses use to manage their people, operations and money.",
      },
      {
        label: "Along the way",
        text: "Working closely with the people who use those systems changed how I think about software. I became just as interested in why someone struggles with an interface as I was in the code behind it.",
      },
      {
        label: "Today",
        text: "Today, that curiosity is taking me further into interaction design, immersive computing and the relationship between people and intelligent systems.",
      },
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
      body: "I led development of enterprise applications across several businesses, working with the departments that use the software every day.",
    },
    {
      organisation: "Diba Marketing Partners",
      body: "I worked with designers and developers to deliver digital platforms, e-commerce experiences and business websites.",
    },
    {
      organisation: "Bitsweaver Limited",
      body: "I began my career building websites and learning how frontend and backend decisions affect one another.",
    },
  ],
  educationLine: "BSc in Information Technology, Accra Institute of Technology, 2018.",
  toolsIntro: "Select a tool to see where it was used. Not every project uses all of them.",
  tools: [
    {
      group: "Interface engineering",
      items: [
        { name: "TypeScript", project: MODNOD },
        { name: "React", project: GTD },
        { name: "Next.js", project: THIS_SITE },
        { name: "Vue" },
        { name: "Nuxt" },
        { name: "Tailwind CSS", project: MODNOD },
      ],
    },
    {
      group: "Backend and architecture",
      items: [{ name: "Laravel", project: MODNOD }, { name: "PHP", project: MODNOD }, { name: "Node.js" }, { name: "Express" }],
    },
    {
      group: "Mobile development",
      items: [
        { name: "React Native", project: FLEX },
        { name: "Expo", project: FLEX },
      ],
    },
    {
      group: "Creative development",
      items: [
        { name: "Three.js", project: GTD },
        { name: "WebGL", project: GTD },
        { name: "GSAP", project: THIS_SITE },
      ],
    },
    {
      group: "Data and infrastructure",
      items: [{ name: "MySQL", project: MODNOD }, { name: "MongoDB" }, { name: "AWS" }, { name: "NGINX" }, { name: "GitHub Actions" }],
    },
    {
      group: "Design and publishing",
      items: [{ name: "Figma" }, { name: "Photoshop" }, { name: "WordPress" }, { name: "Custom CMS development" }],
    },
  ],
  capabilities: [
    {
      title: "Enterprise software",
      body: "Software around the way organisations handle inventory, production, sales, payroll and reporting.",
      link: MODNOD,
    },
    {
      title: "Web and mobile products",
      body: "Taking an idea through interface design, architecture, development and release, with one account across web and mobile.",
      link: FLEX,
    },
    {
      title: "Interactive experiences",
      body: "Websites and 3D environments that combine visual design, motion and performance without losing the content underneath.",
      link: GTD,
    },
    {
      title: "Data and visualisation",
      body: "Interfaces that help people compare options, spot patterns and decide what to look at next.",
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
