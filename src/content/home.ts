import type { HomeContent } from "./types";

/**
 * Homepage copy. Every statement here must trace to something real:
 * the projects list, the About page or David's own words.
 */
export const home: HomeContent = {
  hero: {
    lines: ["Design.", "Engineering.", "Nuanced experience."],
    intro:
      "A senior software engineer based in Ghana, building enterprise software and digital products. I'm particularly interested in how people make sense of the technology they use.",
  },
  intersection: {
    title: "Three questions. One approach.",
    body: "My initials are D.E.N. They also give me three questions I come back to whenever I build something.",
  },
  chapters: [
    {
      id: "design",
      number: "01",
      question: "What should people be able to do?",
      title: "Design",
      body: [
        "Good design starts with understanding what someone is trying to accomplish.",
        "A homebuyer wants to understand a space before committing to a visit. A teller wants to complete a sale without losing track of a customer. Someone attending an event wants to know that their ticket will work when they arrive.",
        "Each of these situations asks something different of the interface.",
      ],
      link: { label: "Explore selected work", href: "/projects" },
    },
    {
      id: "engineering",
      number: "02",
      question: "How do we make it work reliably?",
      title: "Engineering",
      body: [
        "A whole business, running as one system. Every cube is a crate, and it is always somewhere.",
        "Much of my work involves deciding how those pieces fit together. I work with the people who run the business, translate their rules into software and lead developers through implementation and release.",
      ],
      link: { label: "Explore the ModNod case study", href: "/work/modnod-erp" },
    },
    {
      id: "nuanced-experience",
      number: "03",
      question: "How should it feel to use?",
      title: "Nuanced experience",
      body: [
        "Nuance is the part people feel before they can name it.",
        "A dashboard that tells you where to look first. A payment screen that makes it clear whether your money has gone through. A virtual space that helps you understand the size of a room before you visit it.",
        "These are the details I spend time thinking about. They're also what drew me towards human-computer interaction and immersive computing.",
      ],
      aside:
        "Away from the keyboard, I'm often behind another one. Playing the piano and drums has made me pay attention to timing, rhythm and when to leave a little space.",
      link: { label: "About me", href: "/about" },
    },
  ],
};
