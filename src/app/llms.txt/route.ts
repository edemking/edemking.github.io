import { getAbout, getCaseStudies, getProfile, getProjects, getSite } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * /llms.txt: a concise plain-text summary of the site for AI assistants and
 * answer engines (https://llmstxt.org). Generated from the same content as
 * the pages. It points to the public pages rather than repeating them.
 */
export async function GET() {
  const [site, profile, projects, studies, about] = await Promise.all([
    getSite(),
    getProfile(),
    getProjects(),
    getCaseStudies(),
    getAbout(),
  ]);
  const approved = studies.filter((c) => c.approval !== null);

  const lines = [
    `# ${profile.name} (${profile.brand})`,
    "",
    `> ${profile.summary}`,
    "",
    `Contact: ${profile.email}`,
    "",
    "## Pages",
    `- [Home](${absoluteUrl("/")}): introduction and selected work`,
    `- [About](${absoluteUrl("/about")}): background, interests, professional experience, capabilities and tools`,
    `- [Work](${absoluteUrl("/projects")}): selected websites and digital platforms`,
    ...(approved.length ? [`- [Case studies](${absoluteUrl("/work")}): problems, decisions and fictional-data demos`] : []),
    "",
    "## Interests",
    ...about.exploring.map((e) => `- ${e.title}`),
    "",
    ...(approved.length
      ? ["## Case studies", ...approved.map((c) => `- [${c.title}](${absoluteUrl(`/work/${c.slug}`)}): ${c.summary}`), ""]
      : []),
    "## Selected projects",
    ...projects.map((p) => `- [${p.title}](${p.signInOnly ? absoluteUrl(`/work/${p.slug}`) : p.url}): ${p.category}. ${p.description}`),
    "",
    "## Profiles",
    `- [${site.name}](${site.url})`,
    ...profile.social.map((s) => `- [${s.label}](${s.url})`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
