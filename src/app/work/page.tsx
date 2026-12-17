import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { getCaseStudies } from "@/lib/content";
import { recklessThin } from "@/lib/fonts";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Case studies",
  description:
    "Case studies by David Edem Ndanu: the problem, the design and engineering decisions, and an interactive demo built from fictional data.",
  path: "/work",
});

export default async function WorkIndexPage() {
  const studies = await getCaseStudies();

  return (
    <div className="px-4 lg:px-20 pt-36 pb-24">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Case studies", path: "/work" },
          ]),
        ]}
      />
      <h1 className={`${recklessThin.className} text-4xl sm:text-5xl lg:text-7xl`}>Case studies</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Each case study covers the problem, the decisions behind the design and the engineering, and a small interactive demo
        built from invented data.
      </p>
      {studies.length === 0 ? (
        <p className="mt-12 max-w-2xl text-lg">
          Case studies are published only with each client&apos;s written approval, and are being prepared now. In the
          meantime, see the <Link href="/projects" className="underline underline-offset-4">client websites</Link>.
        </p>
      ) : (
        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {studies.map((s) => (
            <li key={s.slug}>
              <Link href={`/work/${s.slug}`} className="group block h-full my-card bg-surface-soft p-6">
                <p className="text-xs uppercase text-muted-foreground">
                  {s.kind} · {s.stage}
                  {s.approval ? "" : " · Draft"}
                </p>
                <h2 className={`${recklessThin.className} mt-3 text-4xl`}>{s.title}</h2>
                <p className="mt-3 text-muted-foreground">{s.tagline}</p>
                <p className="mt-6 text-sm font-bold uppercase group-hover:underline">Read the case study</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
