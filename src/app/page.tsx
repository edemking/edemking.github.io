import HomeView from "@/views/HomeView";
import JsonLd from "@/components/seo/JsonLd";
import { getEducation, getExperience, getProfile, getProjectPreviews } from "@/lib/content";
import { pageMetadata, profilePageSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  description:
    "David Edem Ndanu is a senior software engineer in Accra, Ghana, building web design and custom software. See his experience, selected client websites and CV.",
  path: "/",
});

export default async function HomePage() {
  const [profile, experience, education, previews] = await Promise.all([
    getProfile(),
    getExperience(),
    getEducation(),
    getProjectPreviews(),
  ]);

  return (
    <>
      <JsonLd data={[profilePageSchema("/")]} />
      <HomeView profile={profile} experience={experience} education={education} previews={previews} />
    </>
  );
}
