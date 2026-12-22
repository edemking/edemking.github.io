import AboutView from "@/views/AboutView";
import JsonLd from "@/components/seo/JsonLd";
import { getAbout } from "@/lib/content";
import { breadcrumbSchema, faqSchema, pageMetadata, profilePageSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About David Edem Ndanu · Devedem",
  description:
    "Learn how David moved from building websites to leading software teams, and why he is exploring human-computer interaction and immersive computing.",
  path: "/about",
});

export default async function AboutPage() {
  const about = await getAbout();
  return (
    <>
      <JsonLd
        data={[
          profilePageSchema("/about"),
          faqSchema(about.faq),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <AboutView about={about} />
    </>
  );
}
