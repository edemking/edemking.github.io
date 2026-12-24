import Image from "next/image";
import type { ReactNode } from "react";
import { displaySerif } from "@/lib/fonts";
import type { DesignStage, Visual } from "@/content/types";

/* Building blocks for the case studies written in MDX. None of them needs JavaScript. */

/** A set of decisions: side by side by default, or one to a row with the title on the left. */
export function Decisions({ rows = false, children }: { rows?: boolean; children: ReactNode }) {
  return (
    <div className={rows ? "group/rows is-rows mt-10 border-b border-border" : "mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:gap-x-16"}>{children}</div>
  );
}

export function Decision({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="[&>p:first-of-type]:mt-3 group-[.is-rows]/rows:grid group-[.is-rows]/rows:border-t group-[.is-rows]/rows:border-border group-[.is-rows]/rows:py-8 md:group-[.is-rows]/rows:grid-cols-[2fr_3fr] md:group-[.is-rows]/rows:gap-10 md:group-[.is-rows]/rows:[&>p:first-of-type]:mt-0">
      <h3 className={`${displaySerif.className} text-2xl leading-tight lg:text-3xl`}>{title}</h3>
      {children}
    </section>
  );
}

/** Technical detail a reader can open when they want it. Closed, it is still in the page for search engines. */
export function Detail({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group mt-6 rounded-2xl border border-border px-5 py-4 [&>p:first-of-type]:mt-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base marker:hidden">
        {summary}
        <span aria-hidden="true" className="text-2xl leading-none text-brand transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      {children}
    </details>
  );
}

/** How a design got to where it is: dated stages, oldest first, each with the reason it changed. */
export function Stages({ stages }: { stages: DesignStage[] }) {
  return (
    <ol className="mt-10">
      {stages.map((s) => (
        <li key={s.title} className="grid gap-6 border-t border-border py-10 md:grid-cols-12 md:gap-10 lg:py-14">
          <div className="md:col-span-5">
            <p className="text-sm text-brand">{s.date}</p>
            <h3 className={`${displaySerif.className} mt-3 text-3xl leading-tight lg:text-4xl`}>{s.title}</h3>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{s.body}</p>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-surface ring-1 ring-border md:col-span-7">
            <Image src={s.image.src} alt={s.image.alt} fill sizes="(max-width: 768px) 100vw, 40rem" unoptimized loading="lazy" className="object-cover object-top" />
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Annotated product captures, in the order someone meets them. */
export function Frames({ frames, tall = false }: { frames: Visual[]; tall?: boolean }) {
  return (
    <ol className={`mt-8 grid gap-6 ${tall ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : frames.length > 1 ? "md:grid-cols-2" : ""}`}>
      {frames.map((f, i) => (
        <li key={f.src + i}>
          <figure>
            <div className={`relative overflow-hidden bg-surface ring-1 ring-border ${tall ? "aspect-[9/19.5] rounded-2xl" : "aspect-[16/10] rounded-xl"}`}>
              <Image src={f.src} alt={f.alt} fill sizes={tall ? "(max-width: 640px) 50vw, 20vw" : frames.length > 1 ? "(max-width: 768px) 100vw, 45vw" : "(max-width: 1100px) 100vw, 64rem"} unoptimized loading="lazy" className="object-cover object-top" />
            </div>
            {f.caption && (
              <figcaption className="mt-3 text-sm text-muted-foreground">
                {f.caption}
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ol>
  );
}
