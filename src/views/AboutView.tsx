import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Explorations from "@/components/about/Explorations";
import SketchToInterface from "@/components/about/SketchToInterface";
import ToolExplorer from "@/components/about/ToolExplorer";
import Workspace from "@/components/about/Workspace";
import { Dotted } from "@/components/brand/Dot";
import { displaySerif } from "@/lib/fonts";
import type { AboutContent } from "@/content/types";

/**
 * About: who David is, what he believes about the work, what he is
 * exploring, where he has worked, what he can help build, the tools he
 * uses and a few practical questions. A server component; the desk, the
 * sketch, the explorations and the tools are small client islands.
 *
 * Copy comes from src/content/about.ts; the FAQ doubles as FAQPage schema.
 */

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
        <ol className="mt-20 grid gap-10 border-t border-border pt-10 md:grid-cols-3 lg:mt-28">
          {about.intro.body.map((p) => (
            <li key={p.label}>
              <p className="text-sm text-brand">{p.label}</p>
              <p className="mt-3 max-w-[42ch] text-lg text-muted-foreground">{p.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Why David does the work: from a sketch to software people use */}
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

      {/* What David is exploring */}
      <section id="exploring" aria-labelledby="exploring-title" className="scroll-mt-28 px-4 lg:px-20 py-24 lg:py-36">
        <h2 id="exploring-title" className={sectionTitle}>
          <Dotted text="What I'm exploring" />
        </h2>
        <p className="mt-6 max-w-[60ch] text-lg text-muted-foreground">These are questions, not findings. Each one comes with something to try.</p>
        <div className="mt-12">
          <Explorations items={about.exploring} />
        </div>
      </section>

      {/* Professional experience; the formal record lives in the CV */}
      <section id="journey" aria-labelledby="journey-title" className="scroll-mt-28 bg-surface-soft px-4 lg:px-20 py-24 lg:py-36">
        <h2 id="journey-title" className={sectionTitle}>
          <Dotted text="Professional experience" />
        </h2>
        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
          {about.journey.map((step, i) => (
            <li key={step.organisation} className="group bg-background p-6 transition-colors hover:bg-card lg:p-8">
              <span className="text-sm tabular-nums text-brand">0{i + 1}</span>
              <h3 className={`${displaySerif.className} mt-6 text-3xl leading-tight lg:text-4xl`}>{step.organisation}</h3>
              <p className="mt-4 max-w-[40ch] text-lg text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-lg">
          <span className="text-muted-foreground">Education. </span>
          {about.educationLine}
        </p>
      </section>

      {/* Capabilities */}
      <section aria-labelledby="services-title" className="px-4 lg:px-20 py-24 lg:py-36">
        <h2 id="services-title" className={sectionTitle}>
          <Dotted text="What I can help you build" />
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
            <Dotted text="Tools I build with" />
          </h2>
          <p className="mt-6 max-w-[60ch] text-lg text-muted-foreground">{about.toolsIntro}</p>
        </div>
        <div className="mt-14">
          <ToolExplorer groups={about.tools} />
        </div>
      </section>

      {/* Questions people ask, answered in full sentences so they read well when quoted */}
      <section aria-labelledby="faq-title" className="px-4 lg:px-20 py-24 lg:py-36">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="faq-title" className={sectionTitle}>
              <Dotted text="Questions, answered" />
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
