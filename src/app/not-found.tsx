import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Dotted } from "@/components/brand/Dot";
import { displaySerif } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { absolute: "Page not found · Devedem" },
  description: "This page doesn't exist or has moved.",
  // A missing page must not claim to be the homepage.
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "See my work" },
  { href: "/about", label: "About me" },
];

/** Exported as 404.html, which the host serves for any unknown address. */
export default function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="px-4 lg:px-20 pt-32 lg:pt-40 pb-12">
      <div className="rise-in">
        <p className="text-sm text-brand">404</p>
        <h1 id="not-found-title" className={`${displaySerif.className} mt-4 text-6xl sm:text-7xl lg:text-8xl leading-[1.02] text-balance`}>
          <Dotted text="Page not found" />
        </h1>
        <p className="mt-8 max-w-xl text-xl lg:text-2xl">This page doesn&apos;t exist, or it has moved.</p>
        <ul className="mt-10 flex flex-wrap gap-x-10 gap-y-5">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="group inline-flex items-center gap-2 border-b border-foreground/30 pb-1 text-lg transition-colors hover:border-brand hover:text-brand"
              >
                {link.label}
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
