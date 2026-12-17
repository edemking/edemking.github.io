import { getCaseStudies, getEducation, getExperience, getProfile, getProjects, getSite } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * /llms.txt: a plain-text summary of the site for AI assistants and
 * answer engines (https://llmstxt.org). Generated from the same content
 * as the pages, so it never drifts from what the site says.
 */
export async function GET() {
  const [site, profile, experience, education, projects, studies] = await Promise.all([
    getSite(),
    getProfile(),
    getExperience(),
    getEducation(),
    getProjects(),
    getCaseStudies(),
  ]);
  const approved = studies.filter((c) => c.approval !== null);

  const lines = [
    `# ${site.name}: ${profile.name}`,
    "",
    `> ${profile.summary}`,
    "",
    `${profile.name} (${profile.brand}) is a ${profile.role.toLowerCase()} based in ${profile.location.city}, ${profile.location.country}.`,
    `Contact: ${profile.email}`,
    "",
    "## Pages",
    `- [Home](${absoluteUrl("/")}): introduction, experience and selected work`,
    `- [About](${absoluteUrl("/about")}): background, tech stack and services`,
    `- [Projects](${absoluteUrl("/projects")}): client websites`,
    `- [How this site is built](${absoluteUrl("/how-its-built")}): developer notes on the site's architecture`,
    ...(approved.length ? [`- [Case studies](${absoluteUrl("/work")}): problems, decisions and fictional-data demos`] : []),
    `- [CV (PDF)](${absoluteUrl(profile.cvPath)})`,
    "",
    "## Experience",
    ...experience.map((e) => `- ${e.period}: ${e.role}, ${e.company} (${e.arrangement})`),
    "",
    "## Education",
    ...education.map(
      (e) => `- ${e.period}: ${e.qualification}, ${e.institution}${e.honours ? `, ${e.honours}` : ""}`
    ),
    "",
    ...(approved.length
      ? ["## Case studies", ...approved.map((c) => `- [${c.title}](${absoluteUrl(`/work/${c.slug}`)}): ${c.summary}`), ""]
      : []),
    "## Client websites",
    ...projects.map((p) => `- [${p.title}](${p.url}): ${p.summary}`),
    "",
    "## Profiles",
    ...profile.social.map((s) => `- [${s.label}](${s.url})`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
