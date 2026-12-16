import AboutView from "@/views/AboutView";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata, profilePageSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About David Edem Ndanu",
  description:
    "About David Edem Ndanu, a software engineer in Accra, Ghana: his tech stack and services, from custom site design and dashboards to Figma-to-code, DevOps and backend development.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          profilePageSchema("/about"),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <AboutView />
    </>
  );
}
