import ProjectsView from "@/views/ProjectsView";
import JsonLd from "@/components/seo/JsonLd";
import type { FlagshipItem } from "@/components/work/Flagship";
import { getCaseStudies, getProjects, getProjectsIntro, getShowcases } from "@/lib/content";
import { breadcrumbSchema, pageMetadata, projectsSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Selected Products, Websites and Platforms · Devedem",
  description:
    "Explore David Edem Ndanu's work on property, events and business software, online shopping, creative portfolios and business websites.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const [projects, intro, studies, showcases] = await Promise.all([getProjects(), getProjectsIntro(), getCaseStudies(), getShowcases()]);
  const approved = studies.filter((s) => s.approval !== null);

  // Products with showcase material get the exhibition treatment; the rest are listed as websites.
  const flagships = projects.flatMap((project): FlagshipItem[] => {
    const showcase = showcases.find((s) => s.slug === project.slug);
    if (project.group !== "product" || !showcase) return [];
    const study = approved.find((s) => s.slug === project.slug);
    return [{ project, showcase, study: study && { slug: study.slug, stage: study.stage, kind: study.kind } }];
  });
  const websites = projects.filter((p) => !flagships.some((f) => f.project.slug === p.slug));

  return (
    <>
      <JsonLd
        data={[
          projectsSchema("/projects", projects),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Work", path: "/projects" },
          ]),
        ]}
      />
      <ProjectsView intro={intro} flagships={flagships} websites={websites} />
    </>
  );
}
