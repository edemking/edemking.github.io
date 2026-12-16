import HomeView from "@/views/HomeView";
import JsonLd from "@/components/seo/JsonLd";
import { getEducation, getExperience, getHome, getProfile, getProjectPreviews } from "@/lib/content";
import { pageMetadata, profilePageSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  description:
    "David Edem Ndanu is a senior software engineer in Accra, Ghana, working where design, engineering and human experience meet. See his client websites, experience and CV.",
  path: "/",
});

export default async function HomePage() {
  const [home, profile, experience, education, previews] = await Promise.all([
    getHome(),
    getProfile(),
    getExperience(),
    getEducation(),
    getProjectPreviews(),
  ]);

  return (
    <>
      <JsonLd data={[profilePageSchema("/")]} />
      <HomeView home={home} profile={profile} experience={experience} education={education} previews={previews} />
    </>
  );
}
