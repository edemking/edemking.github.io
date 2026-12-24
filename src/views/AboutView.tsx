import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Explorations from "@/components/about/Explorations";
import SketchToInterface from "@/components/about/SketchToInterface";
import ToolExplorer from "@/components/about/ToolExplorer";
import Workspace from "@/components/about/Workspace";
import { Dotted } from "@/components/brand/Dot";
import { displaySerif } from "@/lib/fonts";
import type { AboutContent } from "@/content/types";

/** The About page. Copy comes from src/content/about.ts. */

const pageTitle = `${displaySerif.className} text-6xl sm:text-7xl lg:text-8xl leading-[1.02]`;
const sectionTitle = `${displaySerif.className} text-5xl sm:text-6xl lg:text-7xl leading-[1.05] text-balance`;

export default function AboutView({ about }: { about: AboutContent }) {
  return (
    <>
      {/* Intro, and the desk */}
      <section aria-labelledby="about-title" className="px-4 lg:px-20 pt-32 lg:pt-40 pb-20 lg:pb-28">
        <div className="grid grid-cols-1 items-end gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="rise-in">
              <h1 id="about-title" className={pageTitle}>
                <Dotted text="About me" />
              </h1>
              <p className="mt-8 max-w-xl text-xl lg:text-2xl">{about.intro.lead}</p>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-6">
            <Workspace />
          </div>
        </div>
        <div className="mt-20 grid border-t border-border pt-10 lg:mt-28 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-7">
            {about.intro.body.map((paragraph) => (
              <p key={paragraph} className="max-w-[62ch] text-lg text-muted-foreground lg:text-xl">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* From a sketch to software people use */}
      <section aria-labelledby="belief-title" className="px-4 lg:px-20">
        <div className="grid gap-12 overflow-hidden rounded-3xl bg-[#0c0a0a] px-6 py-16 text-white sm:px-12 lg:grid-cols-12 lg:items-center lg:px-16 lg:py-24">
          <div className="lg:col-span-6">
            <h2 id="belief-title" className={`${displaySerif.className} text-4xl leading-[1.05] sm:text-5xl lg:text-7xl`}>
              <Dotted text={about.interlude.title} />
            </h2>
            <div className="mt-10 max-w-xl space-y-5 text-lg text-white/80 lg:text-xl">
              {about.interlude.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="min-w-0 lg:col-span-6">
            <SketchToInterface />
          </div>
        </div>
      </section>

      {/* Open questions */}
      <section id="exploring" aria-labelledby="exploring-title" className="scroll-mt-28 px-4 lg:px-20 py-24 lg:py-36">
        <h2 id="exploring-title" className={sectionTitle}>
          What I&apos;m exploring
        </h2>
        <p className="mt-6 max-w-[60ch] text-lg text-muted-foreground">Three open questions, each with something to try.</p>
        <div className="mt-12">
          <Explorations items={about.exploring} />
        </div>
      </section>

      {/* Experience */}
      <section id="journey" aria-labelledby="journey-title" className="scroll-mt-28 bg-surface-soft px-4 lg:px-20 py-24 lg:py-36">
        <h2 id="journey-title" className={sectionTitle}>
          Professional experience
        </h2>
        <ul className="mt-14 border-b border-foreground/20">
          {about.journey.map((step) => (
            <li key={step.organisation} className="grid gap-3 border-t border-foreground/20 py-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
              <h3 className={`${displaySerif.className} text-3xl leading-tight lg:col-span-5 lg:text-4xl`}>{step.organisation}</h3>
              <div className="lg:col-span-7">
                <p className="flex flex-wrap items-baseline justify-between gap-x-6 text-lg">
                  <span>{step.role}</span>
                  <span className="text-base tabular-nums text-muted-foreground">{step.period}</span>
                </p>
                <p className="mt-2 max-w-[60ch] text-lg text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-lg">
          <span className="text-muted-foreground">Education. </span>
          {about.educationLine}
        </p>
      </section>

      {/* Capabilities */}
      <section aria-labelledby="services-title" className="px-4 lg:px-20 py-24 lg:py-36">
        <h2 id="services-title" className={sectionTitle}>
          What I can help you build
        </h2>
        <div className="mt-14 grid grid-cols-1 gap-x-16 gap-y-14 md:grid-cols-2">
          {about.capabilities.map((s) => (
            <article key={s.title} className="group border-t border-foreground/20 pt-8 transition-colors hover:border-brand">
              <h3 className={`${displaySerif.className} text-3xl lg:text-4xl leading-tight`}>{s.title}</h3>
              <p className="mt-4 max-w-[55ch] text-lg text-muted-foreground">{s.body}</p>
              {s.link && (
                <Link href={s.link.href} className="group/link mt-5 inline-flex items-center gap-2 border-b border-foreground/30 pb-0.5 transition-colors hover:border-brand hover:text-brand">
                  For example, {s.link.label}
                  <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover/link:translate-x-1" />
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section aria-labelledby="tools-title" className="bg-surface-soft px-4 lg:px-20 py-24 lg:py-36">
        <div className="max-w-3xl">
          <h2 id="tools-title" className={sectionTitle}>
            Tools I build with
          </h2>
          <p className="mt-6 max-w-[60ch] text-lg text-muted-foreground">{about.toolsIntro}</p>
        </div>
        <div className="mt-14">
          <ToolExplorer groups={about.tools} />
        </div>
      </section>

      {/* Common questions */}
      <section aria-labelledby="faq-title" className="px-4 lg:px-20 py-24 lg:py-36">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="faq-title" className={sectionTitle}>
              Common questions
            </h2>
          </div>
          <dl className="lg:col-span-7 lg:col-start-6">
            {about.faq.map((item) => (
              <div key={item.question} className="border-t border-foreground/20 py-8 first:pt-0 first:border-t-0">
                <dt className={`${displaySerif.className} text-2xl lg:text-3xl leading-snug`}>{item.question}</dt>
                <dd className="mt-4 max-w-[62ch] text-lg text-muted-foreground">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
