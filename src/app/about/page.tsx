import AboutView from "@/views/AboutView";
import JsonLd from "@/components/seo/JsonLd";
import { getAbout } from "@/lib/content";
import { breadcrumbSchema, faqSchema, pageMetadata, profilePageSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About David Edem Ndanu · Devedem",
  description:
    "David Edem Ndanu has built software since 2018. Where he has worked, what he can build for you, and three questions he is exploring.",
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
