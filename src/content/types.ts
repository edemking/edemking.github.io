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
  cvPath: string;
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
  summary: string;
  category: string;
  url: string;
  image: { src: string; alt: string; width: number; height: number };
  /** Smaller card image and background used in the homepage carousel. */
  preview?: { src: string; background: string };
  featured?: boolean;
};

export type Credit = {
  label: string;
  name: string;
  url?: string;
};

export type SiteConfig = {
  url: string;
  name: string;
  title: string;
  description: string;
  locale: string;
  credits: Credit[];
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
  link?: HomeLink;
};

export type Audience = {
  id: string;
  title: string;
  body: string;
  links: HomeLink[];
};

export type HomeContent = {
  hero: { lines: string[]; intro: string; role: string };
  intersection: { title: string; body: string };
  chapters: Chapter[];
  audiences: { title: string; intro: string; items: Audience[] };
};

export type DevNoteEntry = {
  /** Where the note appears, e.g. "home.hero". */
  id: string;
  title: string;
  /** The technique in a few words, shown as a tag. */
  technique: string;
  body: string[];
  /** Repository paths of the files that implement it. */
  files: string[];
  /** A budget or measured number, only when it has actually been measured. */
  budget?: string;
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
  /** Two or three sentences for cards, metadata and llms.txt. */
  summary: string;
  kind: string;
  /** Where the product stands, in words, e.g. "In development". */
  stage: string;
  year: string;
  /** David's role. Left undefined until David confirms it. */
  role?: string;
  stack: string[];
  /** Which simulator the page shows. */
  simulator: "gtd" | "modnod" | "flexaurine";
  /** Null until the client has approved publication in writing. Drafts are never built. */
  approval: CaseStudyApproval | null;
};
