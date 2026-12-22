import type { Metadata } from "next";
import { site } from "@/content/site";
import { profile } from "@/content/profile";
import { education } from "@/content/experience";
import type { CaseStudy, FaqItem, Project } from "@/content/types";

export const absoluteUrl = (path = "/") => new URL(path, site.url).toString();

/** Default social card. The cards in public/img/share are 1200x630 pictures; redo them if the name, role or fonts change. */
export const ogImage = {
  url: "/img/share/home.jpg",
  width: 1200,
  height: 630,
  alt: `${profile.name}, ${profile.role} in ${profile.location.city}, ${profile.location.country}`,
};

/**
 * Metadata for one page: title, description, canonical URL and social cards.
 * Titles are used as written (absolute), so include the brand once in the title itself.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = ogImage,
}: {
  title?: string;
  description: string;
  path: string;
  /** The picture shown when the page is shared. */
  image?: typeof ogImage;
}): Metadata {
  const fullTitle = title ?? site.title;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, images: [image] },
    twitter: { title: fullTitle, description, images: [image.url] },
  };
}

const personId = absoluteUrl("/#person");
const websiteId = absoluteUrl("/#website");

/** The one fact set about David that search and AI engines should agree on. */
export function personSchema() {
  return {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    alternateName: profile.brand,
    jobTitle: profile.role,
    description: profile.summary,
    url: site.url,
    image: absoluteUrl(profile.headshot.src),
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressCountry: "GH",
    },
    alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
    knowsAbout: [
      "Enterprise software",
      "Software architecture",
      "Product engineering",
      "Technical leadership",
      "Interactive websites",
      "Data visualisation",
      "Human-computer interaction",
      "Immersive computing",
      "Laravel",
      "React",
      "Next.js",
    ],
    sameAs: profile.social.map((s) => s.url),
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url: site.url,
    description: site.description,
    inLanguage: "en",
    author: { "@id": personId },
    publisher: { "@id": personId },
  };
}

export function profilePageSchema(path: string) {
  return {
    "@type": "ProfilePage",
    url: absoluteUrl(path),
    isPartOf: { "@id": websiteId },
    mainEntity: { "@id": personId },
  };
}

export function projectsSchema(path: string, projects: Project[]) {
  return {
    "@type": "CollectionPage",
    url: absoluteUrl(path),
    name: "Selected websites and digital platforms",
    isPartOf: { "@id": websiteId },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          name: p.title,
          description: p.description,
          genre: p.category,
          url: p.signInOnly ? absoluteUrl(`/work/${p.slug}`) : p.url,
          image: absoluteUrl(p.image.src),
          contributor: { "@id": personId },
        },
      })),
    },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** A published case study. Only built for studies with client approval. */
export function caseStudySchema(study: CaseStudy) {
  return {
    "@type": "CreativeWork",
    "@id": absoluteUrl(`/work/${study.slug}#case-study`),
    name: `${study.title}: ${study.tagline}`,
    description: study.summary,
    url: absoluteUrl(`/work/${study.slug}`),
    genre: "Case study",
    about: { "@type": "SoftwareApplication", name: study.title, applicationCategory: study.kind },
    keywords: study.stack.join(", "),
    author: { "@id": personId },
    isPartOf: { "@id": websiteId },
    inLanguage: "en",
  };
}

/** The About page's questions and answers, for answer engines. */
export function faqSchema(items: FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
