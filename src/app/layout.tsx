import type { Metadata, Viewport } from "next";
import "./globals.css";
import NavbarNav from "@/components/main/NavbarNav";
import FooterNav from "@/components/main/FooterNav";
import MotionProvider from "@/components/providers/MotionProvider";
import SmoothScroll from "@/components/providers/SmoothScroll";
import JsonLd from "@/components/seo/JsonLd";
import DotEffects from "@/components/brand/DotEffects";
import { figtreeBold, bodySans } from "@/lib/fonts";
import { themeInitScript } from "@/lib/theme";
import { ogImage, personSchema, websiteSchema } from "@/lib/seo";
import { getProfile, getSite } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    metadataBase: new URL(site.url),
    title: { default: site.title, template: `%s | ${site.name}` },
    description: site.description,
    applicationName: site.name,
    authors: [{ name: "David Edem Ndanu", url: site.url }],
    creator: "David Edem Ndanu",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: "/",
      title: site.title,
      description: site.description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: site.title,
      description: site.description,
      images: [ogImage.url],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [site, profile] = await Promise.all([getSite(), getProfile()]);
  const navFont = figtreeBold.className;

  return (
    // The theme class is set by themeInitScript before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <JsonLd data={[personSchema(), websiteSchema()]} />
      </head>
      <body className={`${bodySans.className} ${bodySans.variable} ${figtreeBold.variable} antialiased`}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <MotionProvider>
          <SmoothScroll>
            <NavbarNav parsedClass={navFont} />
            <main id="main">{children}</main>
            <FooterNav parsedClass={navFont} profile={profile} footerNote={site.footerNote} contact={site.contact} />
            <DotEffects />
          </SmoothScroll>
        </MotionProvider>
      </body>
    </html>
  );
}
