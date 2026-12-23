"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { displaySerif } from "@/lib/fonts";
import type { CaseStudy, ProductShowcase, Project, Visual } from "@/content/types";

export type FlagshipItem = {
  project: Project;
  showcase: ProductShowcase;
  study?: Pick<CaseStudy, "slug" | "stage" | "kind">;
};

const link =
  "group inline-flex items-center gap-2 border-b border-foreground/30 pb-1 text-base transition-colors hover:border-brand hover:text-brand";

function Details({ item, index }: { item: FlagshipItem; index: number }) {
  const { project, showcase, study } = item;
  return (
    <div>
      <p className="text-sm text-muted-foreground">
        <span className="tabular-nums text-brand">0{index + 1}</span> · {study?.kind ?? project.category}
        {study && <> · {study.stage}</>}
      </p>
      <h3 className={`${displaySerif.className} mt-3 text-5xl leading-[1.05] lg:text-6xl`}>{project.title}</h3>
      <p className={`${displaySerif.className} mt-3 text-2xl text-muted-foreground lg:text-3xl`}>{showcase.line}</p>
      <p className="mt-5 max-w-[52ch] text-lg">{project.description}</p>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
        {study && (
          <Link href={`/work/${study.slug}`} className={link}>
            Read the case study<span className="sr-only">: {project.title}</span>
            <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        )}
        {!project.signInOnly && (
          <a href={project.url} target="_blank" rel="noopener noreferrer" className={`${link} text-muted-foreground`}>
            Visit {project.title}
            <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    </div>
  );
}

function Shot({ visual, className = "", sizes, priority = false }: { visual: Visual; className?: string; sizes: string; priority?: boolean }) {
  return <Image src={visual.src} alt={visual.alt} fill sizes={sizes} unoptimized priority={priority} className={className} />;
}

/** GTD: from the listing into the space. */
function Spatial({ item, index }: { item: FlagshipItem; index: number }) {
  const { showcase } = item;
  const listing = showcase.frames[0];
  const [inside, setInside] = useState(false);
  return (
    <div>
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-surface sm:aspect-[21/10]"
        onPointerEnter={(e) => e.pointerType === "mouse" && setInside(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setInside(false)}
      >
        {listing && (
          <div className={`absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${inside ? "scale-110 opacity-0" : "opacity-100"}`}>
            <Shot visual={listing} sizes="100vw" className="object-cover object-top" priority />
          </div>
        )}
        <div className={`absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${inside || !listing ? "scale-100 opacity-100" : "scale-[0.92] opacity-0"}`}>
          <Shot visual={showcase.hero} sizes="100vw" className="object-cover sm:object-center" />
        </div>
        {listing && (
          <div role="group" aria-label="View" className="absolute bottom-4 left-4 flex rounded-full bg-black/55 p-1 text-sm text-white backdrop-blur-sm">
            {[
              { on: !inside, label: "The listing", set: false },
              { on: inside, label: "Walk through", set: true },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                aria-pressed={b.on}
                onClick={() => setInside(b.set)}
                className={`min-h-10 rounded-full px-4 transition-colors ${b.on ? "bg-white text-black" : "hover:bg-white/15"}`}
              >
                {b.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{inside || !listing ? showcase.hero.caption : listing.caption}</p>
      <div className="mt-10 lg:w-1/2">
        <Details item={item} index={index} />
      </div>
    </div>
  );
}

/** ModNod and Claims Intelligence: the work, a step at a time. */
function Operational({ item, index }: { item: FlagshipItem; index: number }) {
  const frames = item.showcase.frames;
  const [active, setActive] = useState(0);
  const frame = frames[active] ?? item.showcase.hero;
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <Details item={item} index={index} />
        <ol className="mt-10 border-t border-border" aria-label={`Inside ${item.project.title}`}>
          {frames.map((f, i) => (
            <li key={f.src + i} className="border-b border-border">
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                className="flex w-full items-baseline gap-4 py-3 text-left"
              >
                <span className={`text-xs tabular-nums ${i === active ? "text-brand" : "text-muted-foreground"}`}>0{i + 1}</span>
                <span className={i === active ? "" : "text-muted-foreground"}>{f.caption?.split(":")[0]}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="min-w-0 lg:col-span-7">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-surface ring-1 ring-border">
          {frames.map((f, i) => (
            <div key={f.src + i} className={`absolute inset-0 transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== active}>
              <Shot visual={f} sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover object-top" />
            </div>
          ))}
        </div>
        <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
          {frame.caption}
        </p>
      </div>
    </div>
  );
}

/** Flexaurine: the website and the phone, side by side. */
function Social({ item, index }: { item: FlagshipItem; index: number }) {
  const { showcase } = item;
  const [lifted, setLifted] = useState<number | null>(null);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div className="min-w-0 lg:col-span-7 lg:order-2">
        <div className="relative">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-surface">
            <Shot visual={showcase.hero} sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover object-top" />
          </div>
          <ul className="-mt-16 flex justify-center gap-2 px-2 sm:-mt-24 sm:gap-3" aria-label="The journey in the app">
            {showcase.frames.map((f, i) => (
              <li key={f.src} className="w-[19%] max-w-[7.5rem]">
                <button
                  type="button"
                  aria-pressed={lifted === i}
                  onClick={() => setLifted(lifted === i ? null : i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setLifted(i)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setLifted(null)}
                  style={{ rotate: `${(i - 2) * 3}deg` }}
                  className={`block w-full overflow-hidden rounded-xl border-[3px] border-black bg-black shadow-xl transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                    lifted === i ? "-translate-y-6 scale-110" : ""
                  }`}
                >
                  <Image src={f.src} alt={f.alt} width={f.width} height={f.height} sizes="8rem" unoptimized />
                </button>
                <span className={`mt-2 block text-center text-xs transition-colors ${lifted === i ? "text-brand" : "text-muted-foreground"}`}>{f.caption}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="lg:col-span-5 lg:order-1">
        <Details item={item} index={index} />
      </div>
    </div>
  );
}

export default function Flagship({ item, index }: { item: FlagshipItem; index: number }) {
  if (item.showcase.personality === "spatial") return <Spatial item={item} index={index} />;
  if (item.showcase.personality === "operational" || item.showcase.personality === "analytical") return <Operational item={item} index={index} />;
  return <Social item={item} index={index} />;
}
