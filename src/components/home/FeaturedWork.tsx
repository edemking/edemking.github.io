"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, type TargetAndTransition } from "framer-motion";
import { displaySerif } from "@/lib/fonts";
import type { CaseStudy, ProductShowcase, Project } from "@/content/types";

export type FeaturedItem = {
  project: Project;
  showcase: ProductShowcase;
  /** Present only when the case study is published. */
  study?: Pick<CaseStudy, "slug" | "question" | "kind">;
};

/**
 * Each product is staged in its own way: GTD as a space you lean into,
 * ModNod on a measured grid, Flexaurine tilted like a sticker on a wall,
 * Claims Intelligence rising like a page put on the table.
 */
const STAGE: Record<ProductShowcase["personality"], { enter: TargetAndTransition; rest: TargetAndTransition; frame: string }> = {
  spatial: {
    enter: { opacity: 0, scale: 1.08 },
    rest: { opacity: 1, scale: 1 },
    frame: "rounded-[1.75rem]",
  },
  operational: {
    enter: { opacity: 0, x: 24 },
    rest: { opacity: 1, x: 0 },
    frame: "rounded-lg",
  },
  social: {
    enter: { opacity: 0, rotate: -4, y: 30 },
    rest: { opacity: 1, rotate: -1.5, y: 0 },
    frame: "rounded-[1.25rem]",
  },
  analytical: {
    enter: { opacity: 0, y: 24 },
    rest: { opacity: 1, y: 0 },
    frame: "rounded-lg",
  },
};

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The design chapter's selected work: the products in an editorial list.
 * Hovering, focusing or tapping a name brings its picture forward; each
 * entry links to its case study (or the live product when there is none).
 */
export default function FeaturedWork({ items }: { items: FeaturedItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active];
  if (!current) return null;
  const { showcase, study, project } = current;
  const stage = STAGE[showcase.personality];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <ol className="border-t border-border lg:col-span-5" aria-label="Selected work">
        {items.map((item, i) => {
          const on = i === active;
          return (
            <li key={item.project.slug} className="border-b border-border">
              <button
                type="button"
                aria-pressed={on}
                aria-controls="featured-preview"
                onClick={() => setActive(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onFocus={() => setActive(i)}
                className="group flex w-full items-baseline gap-5 py-6 text-left"
              >
                <span className={`text-sm tabular-nums transition-colors ${on ? "text-brand" : "text-muted-foreground"}`}>0{i + 1}</span>
                <span className="min-w-0">
                  <span
                    className={`${displaySerif.className} block text-4xl leading-[1.05] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-5xl ${
                      on ? "translate-x-2 opacity-100" : "opacity-60 group-hover:opacity-90"
                    }`}
                  >
                    {item.project.title}
                  </span>
                  <span className={`mt-2 block text-base text-muted-foreground transition-opacity ${on ? "opacity-100" : "opacity-0 max-lg:hidden"}`}>
                    {item.showcase.line}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div id="featured-preview" className="min-w-0 lg:col-span-7">
        <div className={`relative aspect-[16/10] overflow-hidden bg-surface ${stage.frame}`}>
          {showcase.personality === "operational" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_right,rgb(124_61_253/0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgb(124_61_253/0.12)_1px,transparent_1px)] bg-[size:12.5%_20%]"
            />
          )}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={project.slug}
              initial={stage.enter}
              animate={stage.rest}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="absolute inset-0"
            >
              <Image
                src={showcase.hero.src}
                alt={showcase.hero.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                unoptimized
                className="object-cover object-top"
              />
            </motion.div>
          </AnimatePresence>
          {showcase.personality === "social" && (
            <motion.div
              key={`${project.slug}-phone`}
              initial={{ opacity: 0, rotate: 10, y: 40 }}
              animate={{ opacity: 1, rotate: 6, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
              className="absolute -bottom-6 right-4 z-10 hidden w-[22%] overflow-hidden rounded-2xl border-4 border-black shadow-2xl sm:block"
            >
              <Image src={showcase.portrait.src} alt="" width={showcase.portrait.width} height={showcase.portrait.height} sizes="12rem" unoptimized />
            </motion.div>
          )}
        </div>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md">
            <p className="text-sm text-muted-foreground">{study?.kind ?? project.category}</p>
            {study && <p className="mt-1 text-lg">{study.question}</p>}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {study && (
              <Link
                href={`/work/${study.slug}`}
                className="group inline-flex items-center gap-2 border-b border-foreground/30 pb-1 transition-colors hover:border-brand hover:text-brand"
              >
                Explore the case study<span className="sr-only">: {project.title}</span>
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            {!project.signInOnly && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border-b border-foreground/30 pb-1 text-muted-foreground transition-colors hover:border-brand hover:text-brand"
              >
                Visit {project.title}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
