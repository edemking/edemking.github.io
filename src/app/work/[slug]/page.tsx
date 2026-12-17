import type { MDXContent } from "mdx/types";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import DevNote from "@/components/dev/DevNote";
import SimulatorIsland from "@/experiences/simulators/SimulatorIsland";
import { getCaseStudies, getCaseStudy } from "@/lib/content";
import { recklessThin } from "@/lib/fonts";
import { breadcrumbSchema, caseStudySchema, pageMetadata } from "@/lib/seo";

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
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  if (!study) return { robots: { index: false } };
  return {
    ...pageMetadata({ title: `${study.title} case study`, description: study.summary, path: `/work/${study.slug}` }),
    ...(study.approval ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  const load = bodies[slug];
  if (!study || !load) notFound();
  const { default: Body } = await load();
  const isDraft = study.approval === null;

  return (
    <article className="px-4 lg:px-20 pt-36 pb-24">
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
      {isDraft && (
        <p role="status" className="mb-8 rounded-2xl bg-[#ffe27a] px-5 py-3 text-black">
          <strong>Draft preview.</strong> Not approved for publication. Role and year still need David&apos;s confirmation, and the
          client&apos;s written approval is required before this page can be built for the live site.
        </p>
      )}
      <p className="uppercase text-sm text-muted-foreground">
        Case study · {study.kind} · {study.stage}
      </p>
      <h1 className={`${recklessThin.className} mt-3 text-5xl lg:text-8xl`}>{study.title}</h1>
      <p className="mt-5 max-w-3xl text-xl lg:text-2xl">{study.tagline}</p>

      <dl className="mt-10 grid max-w-4xl grid-cols-1 gap-6 border-y border-border py-6 sm:grid-cols-3">
        <div>
          <dt className="text-sm uppercase text-muted-foreground">Role</dt>
          <dd className="mt-1">{study.role ?? "To be confirmed"}</dd>
        </div>
        <div>
          <dt className="text-sm uppercase text-muted-foreground">Year</dt>
          <dd className="mt-1">{study.year}</dd>
        </div>
        <div>
          <dt className="text-sm uppercase text-muted-foreground">Stack</dt>
          <dd className="mt-1">{study.stack.join(", ")}</dd>
        </div>
      </dl>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <DevNote id="case.template" />
        <DevNote id="case.simulator" />
      </div>

      <div className="max-w-4xl">
        <Body components={{ Simulator: () => <SimulatorIsland kind={study.simulator} /> }} />
      </div>

      <p className="mt-16 text-sm text-muted-foreground">
        Every demo on this page uses invented data. No client system, record or person appears in it.
      </p>
    </article>
  );
}
