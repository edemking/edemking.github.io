import type { HomeContent } from "./types";

/** Homepage copy. */
export const home: HomeContent = {
  hero: {
    lines: ["Design.", "Engineering.", "Nuanced experience."],
    intro:
      "A senior software engineer based in Ghana, building enterprise software and digital products. I'm particularly interested in how people make sense of the technology they use.",
  },
  intersection: {
    title: "Three questions I always ask.",
    body: "My initials are D.E.N. Each letter is a question I come back to whenever I build something.",
  },
  chapters: [
    {
      id: "design",
      question: "What should people be able to do?",
      title: "Design",
      body: [
        "Good design starts with understanding what someone is trying to accomplish.",
        "A homebuyer wants to understand a space before committing to a visit. A teller wants to complete a sale without losing track of a customer. Someone attending an event wants to know that their ticket will work when they arrive.",
      ],
      link: { label: "See all my work", href: "/projects" },
    },
    {
      id: "engineering",
      question: "How do we make it work reliably?",
      title: "Engineering",
      body: [
        "A whole business, running as one system. Every cube is a crate, and it is always somewhere.",
        "Much of my work involves deciding how those pieces fit together. I work with the people who run the business, translate their rules into software and lead developers through implementation and release.",
      ],
      link: { label: "Read the ModNod case study", href: "/work/modnod-erp" },
    },
    {
      id: "nuanced-experience",
      question: "How should it feel to use?",
      title: "Nuanced experience",
      body: [
        "Nuance is the part people feel before they can name it.",
        "Take a payment screen. If it leaves you wondering whether your money has gone through, it has failed, even when the payment worked.",
        "I spend a lot of time on details like that. They're also what drew me towards human-computer interaction and immersive computing.",
      ],
      aside:
        "Away from the keyboard, I'm often behind another one. Playing the piano and drums has made me pay attention to timing, rhythm and when to leave a little space.",
      link: { label: "About me", href: "/about" },
    },
  ],
};
