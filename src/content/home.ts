import type { HomeContent } from "./types";

/**
 * Homepage copy. Every statement here must trace to something real:
 * the CV, the experience list, the projects list or David's own words.
 * Draft for David's review (Phase 2).
 */
export const home: HomeContent = {
  hero: {
    lines: ["Design.", "Engineering.", "Human experience."],
    intro: "I am a Ghanaian software engineer who crafts solutions to the very detailed end.",
    role: "Senior Software Engineer · Accra, Ghana",
  },
  intersection: {
    title: "Devedem lives where three disciplines meet",
    body: "Every project I take on answers three questions: how it should look, how it should work, and how it should feel to the person using it. The chapters below follow those questions through real work.",
  },
  chapters: [
    {
      id: "design",
      number: "01",
      question: "How should it look?",
      title: "Design",
      body: [
        "I design and build websites for clients in food, art, real estate, engineering and shipping. Each one starts from the client's brand and ends as a site they can grow with.",
        "Hover or tap the samples to see pieces of that work up close.",
      ],
      link: { label: "See all projects", href: "/projects" },
    },
    {
      id: "engineering",
      number: "02",
      question: "How should it work?",
      title: "Engineering",
      body: [
        "Since 2018 I have worked as a web developer, a software engineer and a senior software engineer, building custom sites, dashboards and software for teams in Ghana and remotely.",
        "My degree in Information Technology, with First Class Honours, is where it started.",
      ],
      link: { label: "Download my CV", href: "/David-Edem-Ndanu-CV.pdf", external: true },
    },
    {
      id: "human-experience",
      number: "03",
      question: "How should it feel?",
      title: "Human experience",
      body: [
        "Software is for people. I focus on crafting digital solutions and seamless user experiences, because the details are where people notice the difference.",
        "Behind the work: what keeps me going, and what I listen to while I build.",
      ],
      link: { label: "More about me", href: "/about" },
    },
  ],
  audiences: {
    title: "Find your way in",
    intro: "Different visitors come here for different reasons. Start with what matters to you.",
    items: [
      {
        id: "admissions",
        title: "Graduate admissions",
        body: "My education, my First Class degree and the path from web developer to senior engineer.",
        links: [
          { label: "Read my CV", href: "/David-Edem-Ndanu-CV.pdf", external: true },
          { label: "About me", href: "/about" },
        ],
      },
      {
        id: "research",
        title: "Professors and research teams",
        body: "My engineering background and the projects behind it. Pages on research interests and teaching are being prepared.",
        links: [
          { label: "Read my CV", href: "/David-Edem-Ndanu-CV.pdf", external: true },
          { label: "Code on GitHub", href: "https://github.com/edemking", external: true },
        ],
      },
      {
        id: "employers",
        title: "Engineering leaders",
        body: "The roles I have held, the teams I have worked with and the code I write.",
        links: [
          { label: "My experience", href: "/#engineering" },
          { label: "Code on GitHub", href: "https://github.com/edemking", external: true },
        ],
      },
      {
        id: "clients",
        title: "Clients and collaborators",
        body: "Websites and custom software, designed and built end to end. Tell me what you have in mind.",
        links: [
          { label: "See projects", href: "/projects" },
          { label: "Email me", href: "mailto:davidedemofc@gmail.com", external: true },
        ],
      },
    ],
  },
};
