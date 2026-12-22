import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Dotted } from "@/components/brand/Dot";
import Flagship, { type FlagshipItem } from "@/components/work/Flagship";
import { displayLight, displayThin } from "@/lib/fonts";
import type { Project } from "@/content/types";

const groupTitle = `${displayThin.className} text-4xl sm:text-5xl lg:text-6xl leading-[1.05]`;
const textLink =
  "inline-flex items-center gap-1.5 border-b border-foreground/30 pb-0.5 text-base transition-colors hover:border-brand hover:text-brand";

/**
 * Column spans that keep the websites grid free of a lone last card:
 * the first card is wide, and on large screens the last one widens to
 * close its row when needed.
 */
function spanFor(i: number, n: number) {
  if (i === 0) return "md:col-span-2";
  const last = i === n - 1;
  const mdOdd = (n - 1) % 2 === 1;
  const lgRest = (n - 2) % 3;
  const md = last && mdOdd ? "md:col-span-2" : "";
  const lg = last && lgRest === 1 ? "lg:col-span-3" : last && lgRest === 2 ? "lg:col-span-2" : last && mdOdd ? "lg:col-span-1" : "";
  return `${md} ${lg}`;
}

function WebsiteCard({ project, wide }: { project: Project; wide: boolean }) {
  return (
    <article className="flex h-full flex-col">
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View ${project.title} (opens in a new tab)`}
        data-cursor="View project"
        className="group block rounded-2xl"
      >
        <span className={`block overflow-hidden rounded-2xl bg-surface ${wide ? "aspect-[16/10] lg:aspect-[21/10]" : "aspect-[16/10]"}`}>
          <Image
            className="h-full w-full object-cover object-top transition duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            src={project.image.src}
            alt=""
            width={project.image.width}
            height={project.image.height}
            sizes={wide ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
            loading="lazy"
            unoptimized
          />
        </span>
      </a>
      <span className="mt-5 block text-sm text-muted-foreground">{project.category}</span>
      <h3 className={`${displayLight.className} mt-1 text-3xl`}>{project.title}</h3>
      <p className="mt-2 max-w-[55ch] text-base text-muted-foreground">{project.description}</p>
      <div className="mt-4">
        <a href={project.url} target="_blank" rel="noopener noreferrer" className={textLink}>
          View the website
          <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}

/**
 * Work: the three products as an exhibition, each staged in its own way,
 * then the websites. A server component; only the flagship compositions
 * are interactive.
 */
export default function ProjectsView({ intro, flagships, websites }: { intro: string; flagships: FlagshipItem[]; websites: Project[] }) {
  const pageTitle = `${displayThin.className} text-6xl sm:text-7xl lg:text-8xl leading-[1.02]`;

  return (
    <div className="px-4 lg:px-20">
      <header className="max-w-3xl pt-32 pb-16 lg:pt-40 lg:pb-24">
        <div className="rise-in">
          <h1 className={pageTitle}>
            <Dotted text="Selected work" />
          </h1>
          <p className="mt-8 text-xl lg:text-2xl">{intro}</p>
        </div>
      </header>

      <section aria-labelledby="product-title" className="pb-24 lg:pb-32">
        <h2 id="product-title" className={`${groupTitle} mb-12 lg:mb-16`}>
          <Dotted text="Products and platforms" />
        </h2>
        <ol className="space-y-28 lg:space-y-40">
          {flagships.map((item, i) => (
            <li key={item.project.slug}>
              <Flagship item={item} index={i} />
            </li>
          ))}
        </ol>
      </section>

      {websites.length > 0 && (
        <section aria-labelledby="website-title" className="border-t border-border pt-24 pb-24 lg:pt-32 lg:pb-32">
          <h2 id="website-title" className={`${groupTitle} mb-12 lg:mb-16`}>
            <Dotted text="Websites" />
          </h2>
          <ul className="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-20">
            {websites.map((project, i) => (
              <li key={project.slug} className={spanFor(i, websites.length)}>
                <WebsiteCard project={project} wide={i === 0 || spanFor(i, websites.length).includes("lg:col-span-2")} />
              </li>
            ))}
          </ul>
          <p className="mt-16 max-w-[60ch] text-base text-muted-foreground">
            Want to know how the products came together?{" "}
            <Link href="/work" className="text-foreground underline underline-offset-4 hover:text-brand">
              Read the case studies
            </Link>
            .
          </p>
        </section>
      )}
    </div>
  );
}
