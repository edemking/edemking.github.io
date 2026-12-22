/**
 * Content model for devedem.com.
 *
 * These types are the contract between the site and wherever content lives.
 * Today that is the files in `src/content/`; later it can be a Laravel API.
 * Pages only ever read content through `src/lib/content.ts`.
 */

export type SocialLink = {
  label: string;
  url: string;
};

export type Profile = {
  name: string;
  brand: string;
  role: string;
  location: { city: string; country: string };
  timeZone: string;
  summary: string;
  email: string;
  phone: { display: string; href: string };
  /** Public CV. Leave unset until a version without third-party contact details is approved; every CV link is hidden while unset. */
  cvPath?: string;
  headshot: { src: string; alt: string; width: number; height: number };
  social: SocialLink[];
  /** Kind words from David's father, shown on the homepage. */
  motivation: { quote: string; author: string; relation: string };
  /** Tracks shown in the playlist card (Spotify track ids). */
  playlist: string[];
};

export type ExperienceItem = {
  period: string;
  role: string;
  company: string;
  arrangement: string;
};

export type EducationItem = {
  period: string;
  qualification: string;
  institution: string;
  honours?: string;
};

export type Project = {
  slug: string;
  title: string;
  /** Short, task-focused line for the homepage list: what a visitor comes to do. */
  caption: string;
  /** One sentence for the Work page: what the project lets people do. Vary the openings. */
  description: string;
  category: string;
  /** Products and platforms are listed before client websites on the Projects page. */
  group: "product" | "website";
  url: string;
  /** True when `url` opens a sign-in screen: the site links to the case study instead. */
  signInOnly?: boolean;
  image: { src: string; alt: string; width: number; height: number };
  /** Smaller card image and background used in the homepage carousel. */
  preview?: { src: string; background: string };
  featured?: boolean;
};

export type SiteConfig = {
  url: string;
  name: string;
  title: string;
  description: string;
  locale: string;
  /** Closing line in the footer. */
  footerNote: string;
  /** The invitation at the close of every page. */
  contact: { title: string; body: string };
};

export type HomeLink = {
  label: string;
  href: string;
  /** True for links that leave devedem.com or open a file. */
  external?: boolean;
};

export type Chapter = {
  /** Used as the section's anchor, e.g. /#design. */
  id: string;
  number: string;
  title: string;
  /** The question the chapter answers, shown above the title. */
  question: string;
  body: string[];
  /** Short titled points shown beside the chapter, e.g. engineering decisions. */
  highlights?: TitledText[];
  /** A personal note set apart from the body. */
  aside?: string;
  link?: HomeLink;
};

export type HomeContent = {
  hero: { lines: string[]; intro: string };
  intersection: { title: string; body: string };
  chapters: Chapter[];
};

export type TitledText = { title: string; body: string };

/** One question and its answer, written to stand on its own when quoted. */
export type FaqItem = { question: string; answer: string };

/** A link from About to a page that shows the work, e.g. a case study. */
export type WorkLink = { label: string; href: string };

export type AboutContent = {
  intro: { lead: string; body: { label: string; text: string }[] };
  /** The editorial moment: the statement and what it means to David. */
  interlude: { title: string; body: string[] };
  /** Areas David is exploring: each is a question, not a finding. */
  exploring: { id: "hci" | "immersive" | "agency"; title: string; question: string; /** What the visitor is invited to try. */ invitation: string; link?: WorkLink }[];
  journey: { organisation: string; body: string }[];
  /** One verified line; the formal record belongs in the CV. */
  educationLine: string;
  /** `project` names verified use in a published product. */
  tools: { group: string; items: { name: string; project?: WorkLink }[] }[];
  toolsIntro: string;
  capabilities: (TitledText & { link?: WorkLink })[];
  faq: FaqItem[];
};

/** An image with the facts needed to lay it out without a shift. */
export type Visual = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** A short line shown with the image, naming what it shows. */
  caption?: string;
};

/**
 * The visual material for one flagship product, shared by the homepage,
 * Work, the case studies index and the case study itself. Images are the
 * product's own portfolio captures, made with fictional demonstration data.
 */
export type ProductShowcase = {
  slug: string;
  /** How the product should feel wherever it appears. */
  personality: "spatial" | "operational" | "social";
  /** The editorial line on Work, e.g. "From the factory floor to the sales counter." */
  line: string;
  hero: Visual;
  /** A tall image for phones and narrow columns. */
  portrait: Visual;
  /** A short sequence through the product, in the order someone meets it. */
  frames: Visual[];
  /** Extra captures of the website, for products that also have an app. */
  web?: Visual[];
  /** How the design got here, oldest first. Every stage is a dated capture from the project's own files. */
  stages?: DesignStage[];
};

export type DesignStage = {
  /** When it was current, as shown to readers, e.g. "8 December". */
  date: string;
  title: string;
  /** What changed and why, in a few sentences. */
  body: string;
  image: Visual;
};

export type CaseStudyApproval = {
  /** Who approved publication, e.g. the client's representative. */
  approvedBy: string;
  /** ISO date of the written approval. */
  date: string;
  /** Where the written approval is kept (not the approval itself). */
  record?: string;
};

export type CaseStudy = {
  slug: string;
  title: string;
  /** One line under the title. */
  tagline: string;
  /** The human question the study answers, shown first. */
  question: string;
  /** A short opening, one or two paragraphs, before the demo. */
  intro: string[];
  /** Search title, without the brand (the template adds it). */
  seoTitle: string;
  /** Two or three sentences for cards, metadata and llms.txt. */
  summary: string;
  kind: string;
  /** Where the product stands, in words, e.g. "In development". */
  stage: string;
  year: string;
  /** David's role, as he confirmed it. */
  role?: string;
  stack: string[];
  /** Which simulator the page shows. */
  simulator: "gtd" | "modnod" | "flexaurine";
  /** Null until the client has approved publication in writing. Drafts are never built. */
  approval: CaseStudyApproval | null;
};
