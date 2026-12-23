import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";
import { Dotted } from "@/components/brand/Dot";
import { getCaseStudies, getShowcases } from "@/lib/content";
import { displaySerif } from "@/lib/fonts";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import type { ProductShowcase } from "@/content/types";

const INTRO = [
  "Some of the most interesting problems I've worked on started with a simple question about how someone would use the software.",
  "These case studies explore the decisions that followed. You can try some of them for yourself.",
];

/** Each study's character, named on the landing page. */
const IDENTITY: Record<ProductShowcase["personality"], string> = {
  spatial: "An immersive spatial experience",
  operational: "A dynamic business workflow",
  social: "A mobile-first social and event experience",
  analytical: "A guided route from question to answer",
};

/** Approved studies only; drafts shown with SHOW_DRAFTS do not make the page indexable. */
async function getApproved() {
  return (await getCaseStudies()).filter((c) => c.approval !== null);
}

export async function generateMetadata(): Promise<Metadata> {
  if ((await getApproved()).length === 0) {
    return {
      ...pageMetadata({
        title: "Case Studies in Preparation · Devedem",
        description: "Case studies are being prepared. Explore David's selected websites and digital platforms in the meantime.",
        path: "/work",
      }),
      robots: { index: false, follow: true },
    };
  }
  return pageMetadata({
    title: "Case Studies · Devedem",
    description: "Case studies by David Edem Ndanu: the question behind each product, the decisions that followed, and a demo you can try.",
    path: "/work",
  });
}

const link = "group/link inline-flex items-center gap-2 border-b border-foreground/30 pb-1 transition-colors hover:border-brand hover:text-brand";

export default async function WorkIndexPage() {
  const [studies, approved, showcases] = await Promise.all([getCaseStudies(), getApproved(), getShowcases()]);
  const title = `${displaySerif.className} text-6xl sm:text-7xl lg:text-8xl leading-[1.02]`;

  return (
    <div className="px-4 lg:px-20 pt-32 lg:pt-40 pb-24">
      {approved.length > 0 && (
        <JsonLd
          data={[
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Case studies", path: "/work" },
            ]),
          ]}
        />
      )}
      <header className="rise-in max-w-3xl pb-16 lg:pb-24">
        <h1 className={title}>
          <Dotted text="Case studies" />
        </h1>
        {studies.length > 0 &&
          INTRO.map((p, i) => (
            <p key={p} className={i === 0 ? "mt-8 text-xl lg:text-2xl" : "mt-5 text-lg text-muted-foreground lg:text-xl"}>
              {p}
            </p>
          ))}
      </header>
      {studies.length === 0 ? (
        <p className="max-w-2xl text-lg text-muted-foreground">
          Case studies are being prepared. In the meantime, explore{" "}
          <Link href="/projects" className="text-foreground underline underline-offset-4 hover:text-brand">
            selected websites and digital platforms
          </Link>
          .
        </p>
      ) : (
        <ol className="space-y-24 lg:space-y-36">
          {studies.map((s, i) => {
            const show = showcases.find((v) => v.slug === s.slug);
            const flip = i % 2 === 1;
            // The second picture shows on hover: a glimpse of the next step in the product.
            const glimpse = show && (show.personality === "social" ? show.portrait : show.frames.find((f) => f.src !== show.hero.src));
            return (
              <li key={s.slug} className="grid gap-10 lg:grid-cols-12 lg:items-center">
                {show && (
                  <Link
                    href={`/work/${s.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className={`group relative block overflow-hidden bg-surface lg:col-span-7 ${flip ? "lg:order-2" : ""} ${
                      show.personality === "spatial" ? "aspect-[4/3] rounded-[1.75rem]" : show.personality === "operational" || show.personality === "analytical" ? "aspect-[16/10] rounded-lg ring-1 ring-border" : "aspect-[16/10] rounded-[1.25rem]"
                    }`}
                  >
                    <Image
                      src={show.hero.src}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      unoptimized
                      priority={i === 0}
                      className="object-cover object-top transition duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                    {glimpse && (
                      <span
                        className={`absolute transition duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          show.personality === "social"
                            ? "bottom-4 right-6 w-[24%] translate-y-6 rotate-6 overflow-hidden rounded-2xl border-4 border-black opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                            : "inset-0 opacity-0 group-hover:opacity-100"
                        }`}
                      >
                        {show.personality === "social" ? (
                          <Image src={glimpse.src} alt="" width={glimpse.width} height={glimpse.height} sizes="12rem" unoptimized loading="lazy" />
                        ) : (
                          <Image src={glimpse.src} alt="" fill sizes="(max-width: 1024px) 100vw, 58vw" unoptimized loading="lazy" className="object-cover object-top" />
                        )}
                      </span>
                    )}
                  </Link>
                )}
                <div className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
                  <p className="text-sm text-muted-foreground">
                    <span className="tabular-nums text-brand">0{i + 1}</span> · {show ? IDENTITY[show.personality] : s.kind}
                  </p>
                  <h2 className={`${displaySerif.className} mt-4 text-5xl lg:text-6xl`}>{s.title}</h2>
                  <p className={`${displaySerif.className} mt-4 text-2xl leading-snug lg:text-3xl`}>{s.question}</p>
                  <p className="mt-5 max-w-[52ch] text-lg text-muted-foreground">{s.intro[0]}</p>
                  <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                    {s.role && (
                      <div>
                        <dt className="text-muted-foreground">Role</dt>
                        <dd>{s.role}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-muted-foreground">Status</dt>
                      <dd>
                        {s.stage}
                        {s.approval ? "" : " · Draft"}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                    <Link href={`/work/${s.slug}`} className={link}>
                      Explore the case study<span className="sr-only">: {s.title}</span>
                      <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover/link:translate-x-1" />
                    </Link>
                    <Link href={`/work/${s.slug}#demo`} className={`${link} text-muted-foreground`}>
                      Try the interactive demo<span className="sr-only">: {s.title}</span>
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
