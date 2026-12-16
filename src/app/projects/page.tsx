import ProjectsView from "@/views/ProjectsView";
import JsonLd from "@/components/seo/JsonLd";
import { getProjects } from "@/lib/content";
import { breadcrumbSchema, pageMetadata, projectsSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Client websites designed and built by David Edem Ndanu, including Diba Delight, GB Hub Africa, Top Star Shipping, Ulani, Alfield Engineering, Governor and Indigin.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <JsonLd
        data={[
          projectsSchema("/projects", projects),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
          ]),
        ]}
      />
      <ProjectsView projects={projects} />
    </>
  );
}
