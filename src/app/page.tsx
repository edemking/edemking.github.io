import HomeView from "@/views/HomeView";
import JsonLd from "@/components/seo/JsonLd";
import { getCaseStudies, getHome, getProfile, getProjects, getShowcases, getSite } from "@/lib/content";
import { pageMetadata, profilePageSchema } from "@/lib/seo";
import type { FeaturedItem } from "@/components/home/FeaturedWork";

export async function generateMetadata() {
  const site = await getSite();
  return pageMetadata({ description: site.description, path: "/" });
}

export default async function HomePage() {
  const [home, profile, projects, showcases, studies] = await Promise.all([
    getHome(),
    getProfile(),
    getProjects(),
    getShowcases(),
    getCaseStudies(),
  ]);

  // The featured products, in the order the projects list gives them.
  const featured = projects.flatMap((project): FeaturedItem[] => {
    const showcase = showcases.find((s) => s.slug === project.slug);
    if (!project.featured || !showcase) return [];
    const study = studies.find((s) => s.slug === project.slug);
    return [{ project, showcase, study: study && { slug: study.slug, question: study.question, kind: study.kind } }];
  });

  return (
    <>
      <JsonLd data={[profilePageSchema("/")]} />
      <HomeView home={home} profile={profile} featured={featured} />
    </>
  );
}
