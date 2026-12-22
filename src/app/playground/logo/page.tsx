import LogoPlaygroundView from "@/views/LogoPlaygroundView";
import { pageMetadata } from "@/lib/seo";

/**
 * Prototype page for the 3D logo, used to test it on the device matrix
 * before and while it runs on the homepage. Kept out of search results
 * until the Playground section launches (Phase 5).
 */
export const metadata = {
  ...pageMetadata({
    title: "3D logo prototype · Devedem",
    description: "A prototype of the interactive 3D Devedem logo, extruded in the browser from the vector mark.",
    path: "/playground/logo",
  }),
  robots: { index: false, follow: true },
};

export default function LogoPlaygroundPage() {
  return <LogoPlaygroundView />;
}
