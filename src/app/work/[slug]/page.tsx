import type { MDXContent } from "mdx/types";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";
import { Decision, Decisions, Detail, Frames, Stages } from "@/components/case-study/blocks";
import SimulatorIsland from "@/experiences/simulators/SimulatorIsland";
import { getCaseStudies, getCaseStudy, getProjects, getShowcases } from "@/lib/content";
import { displaySerif } from "@/lib/fonts";
import { breadcrumbSchema, caseStudySchema, ogImage, pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

/**
 * Static export needs at least one param. While no case study is approved,
 * a placeholder is built that renders the not-found page (noindex).
 */
const PLACEHOLDER = "_none";

export async function generateStaticParams() {
  const list = await getCaseStudies();
  return list.length ? list.map((c) => ({ slug: c.slug })) : [{ slug: PLACEHOLDER }];
}

const bodies: Record<string, () => Promise<{ default: MDXContent }>> = {
  gtd: () => import("@/content/case-studies/gtd.mdx"),
  "modnod-erp": () => import("@/content/case-studies/modnod-erp.mdx"),
  flexaurine: () => import("@/content/case-studies/flexaurine.mdx"),
  "claims-intelligence": () => import("@/content/case-studies/claims-intelligence.mdx"),
};

/** How each product's hero picture is framed, in keeping with its character. */
const HERO_FRAME = {
  spatial: "aspect-[4/3] sm:aspect-[21/9] rounded-[1.75rem]",
  operational: "aspect-[16/10] rounded-lg ring-1 ring-border",
  social: "aspect-[16/10] rounded-[1.25rem] sm:-rotate-1",
  analytical: "aspect-[16/10] rounded-lg ring-1 ring-border",
} as const;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  if (!study) return { robots: { index: false } };
  return {
    // The full summary runs past what search results show, so the snippet is the question and its first sentence.
    ...pageMetadata({ title: `${study.seoTitle} · Devedem`, description: `${study.question} ${study.summary.split(". ")[0].replace(/\.?$/, ".")}`, path: `/work/${study.slug}`, image: { ...ogImage, url: `/img/share/${study.slug}.jpg`, alt: `${study.title}: ${study.question}` } }),
    ...(study.approval ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const [study, studies, showcases, projects] = await Promise.all([getCaseStudy(slug), getCaseStudies(), getShowcases(), getProjects()]);
  const load = bodies[slug];
  if (!study || !load) notFound();
  const { default: Body } = await load();
  const isDraft = study.approval === null;
  const showcase = showcases.find((s) => s.slug === slug);
  const project = projects.find((p) => p.slug === slug);
  const next = studies[(studies.findIndex((s) => s.slug === slug) + 1) % studies.length];
  const nextShowcase = next && showcases.find((s) => s.slug === next.slug);

  const components = {
    Simulator: () => (
      <div id="demo" className="scroll-mt-28">
        <SimulatorIsland kind={study.simulator} />
      </div>
    ),
    Frames: ({ tall }: { tall?: boolean }) => (showcase ? <Frames frames={showcase.frames} tall={tall} /> : null),
    WebFrames: () => (showcase?.web ? <Frames frames={showcase.web} /> : null),
    BreakTheSale: () => <SimulatorIsland kind="sale" />,
    Stages: () => (showcase?.stages ? <Stages stages={showcase.stages} /> : null),
    Decisions,
    Decision,
    Detail,
  };

  return (
    <article className="pt-32 pb-24 lg:pt-40">
      {!isDraft && (
        <JsonLd
          data={[
            caseStudySchema(study),
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Case studies", path: "/work" },
              { name: study.title, path: `/work/${study.slug}` },
            ]),
          ]}
        />
      )}

      <header className="px-4 lg:px-20">
        {isDraft && (
          <p role="status" className="mb-8 rounded-2xl bg-[#ffe27a] px-5 py-3 text-black">
            <strong>Draft preview.</strong> Not approved for publication. Role and year still need David&apos;s confirmation, and the
            client&apos;s written approval is required before this page can be built for the live site.
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          <Link href="/work" className="hover:text-brand">
            Case studies
          </Link>{" "}
          · {study.kind}
        </p>
        <h1 className={`${displaySerif.className} mt-4 text-6xl leading-[1.02] lg:text-8xl`}>{study.title}</h1>
        <p className="mt-5 max-w-3xl text-xl lg:text-2xl">{study.tagline}</p>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href="#demo"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-inverse px-6 py-3 text-inverse-foreground transition hover:bg-brand hover:text-white"
          >
            Try the demo
            <ArrowDown aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
          </a>
          {project && !project.signInOnly && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border-b border-foreground/30 pb-1 hover:border-brand hover:text-brand"
            >
              Visit {project.title}
              <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </header>

      {showcase && (
        <figure className="mt-14 px-4 lg:mt-20 lg:px-20">
          <div className={`relative overflow-hidden bg-surface ${HERO_FRAME[showcase.personality]}`}>
            <Image src={showcase.hero.src} alt={showcase.hero.alt} fill priority sizes="100vw" unoptimized className="object-cover object-top" />
          </div>
          {showcase.hero.caption && <figcaption className="mt-3 text-sm text-muted-foreground">{showcase.hero.caption}</figcaption>}
        </figure>
      )}

      {/* The central question, then the facts a recruiter or client looks for first */}
      <section aria-labelledby="question" className="mt-20 grid gap-12 px-4 lg:mt-28 lg:grid-cols-12 lg:px-20">
        <div className="lg:col-span-8">
          <p className="text-sm text-brand">The question</p>
          <h2 id="question" className={`${displaySerif.className} mt-4 text-4xl leading-[1.1] lg:text-6xl`}>
            {study.question}
          </h2>
          {study.intro.map((p) => (
            <p key={p} className="mt-6 max-w-[60ch] text-lg text-muted-foreground lg:text-xl">
              {p}
            </p>
          ))}
        </div>
        <dl className="grid h-fit grid-cols-2 gap-6 border-t border-border pt-6 lg:col-span-3 lg:col-start-10 lg:grid-cols-1">
          {study.role && (
            <div>
              <dt className="text-sm text-muted-foreground">Role</dt>
              <dd className="mt-1">{study.role}</dd>
            </div>
          )}
          <div>
            <dt className="text-sm text-muted-foreground">Status</dt>
            <dd className="mt-1">{study.stage}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Year</dt>
            <dd className="mt-1">{study.year}</dd>
          </div>
          <div className="col-span-2 lg:col-span-1">
            <dt className="text-sm text-muted-foreground">Built with</dt>
            <dd className="mt-1">{study.stack.join(", ")}</dd>
          </div>
        </dl>
      </section>

      <div className="mt-8 px-4 lg:px-20">
        <div className="max-w-5xl">
          <Body components={components} />
        </div>
        <p className="mt-16 text-sm text-muted-foreground">
          Every demo on this page uses invented data. No client system, record or person appears in it.
        </p>
      </div>

      {next && next.slug !== study.slug && (
        <nav aria-label="Next case study" className="mt-24 px-4 lg:px-20">
          <Link href={`/work/${next.slug}`} className="group grid items-center gap-8 border-t border-border pt-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-sm text-muted-foreground">Next case study</p>
              <p className={`${displaySerif.className} mt-3 text-5xl transition-colors group-hover:text-brand lg:text-7xl`}>{next.title}</p>
              <p className="mt-3 max-w-[48ch] text-lg text-muted-foreground">{next.question}</p>
              <span className="mt-6 inline-flex items-center gap-2 border-b border-foreground/30 pb-1 group-hover:border-brand group-hover:text-brand">
                Read it
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
            {nextShowcase && (
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-surface md:col-span-5">
                <Image
                  src={nextShowcase.hero.src}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  unoptimized
                  loading="lazy"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
            )}
          </Link>
        </nav>
      )}
    </article>
  );
}
