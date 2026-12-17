import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { getCaseStudies } from "@/lib/content";

export const dynamic = "force-static";

/** Add new routes here as they ship (playground, research…). */
const routes = [
  { path: "/", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/projects", priority: 0.8 },
  { path: "/how-its-built", priority: 0.5 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  // Only approved case studies are listed; drafts are never in the sitemap.
  const approved = (await getCaseStudies()).filter((c) => c.approval !== null);
  const caseStudyRoutes = approved.length
    ? [{ path: "/work", priority: 0.9 }, ...approved.map((c) => ({ path: `/work/${c.slug}`, priority: 0.9 }))]
    : [];

  return [...routes, ...caseStudyRoutes].map(({ path, priority }) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: "monthly",
    priority,
  }));
}
