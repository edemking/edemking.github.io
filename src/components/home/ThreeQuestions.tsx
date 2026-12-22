"use client";

import { useState } from "react";
import { Dotted } from "@/components/brand/Dot";
import LogoIsland from "@/experiences/logo/LogoIsland";
import type { LogoMode } from "@/experiences/logo/LogoScene";
import { displaySerif } from "@/lib/fonts";
import type { Chapter, HomeContent } from "@/content/types";

const MODE_BY_CHAPTER: Record<string, LogoMode> = {
  design: "design",
  engineering: "engineering",
  "nuanced-experience": "nuanced",
};

const CAPTION: Record<LogoMode, string> = {
  design: "Design: the mark as it was constructed, its outline and the points its curves pass through.",
  engineering: "Engineering: the same mark taken apart, so you can see how its layers and parts fit together.",
  nuanced: "Nuanced experience: the finished object, polished and lit, turning towards you.",
};

const headerStyle = `${displaySerif.className} text-4xl sm:text-5xl lg:text-7xl text-wrap`;

/**
 * "Three questions. One approach." The 3D mark answers each question in
 * its own way. Hovering or focusing a question previews its state; the
 * buttons under the mark choose one for touch screens and keyboards.
 * Leaving the list returns the mark to whatever was chosen, by default the
 * finished form.
 */
export default function ThreeQuestions({ intersection, chapters }: { intersection: HomeContent["intersection"]; chapters: Chapter[] }) {
  const [chosen, setChosen] = useState<LogoMode>("nuanced");
  const [preview, setPreview] = useState<LogoMode | null>(null);
  const mode = preview ?? chosen;

  return (
    <section aria-labelledby="intersection-title" className="px-4 lg:px-20 pt-24 pb-4 lg:pt-40 lg:pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 min-w-0">
          <LogoIsland mode={mode} className="aspect-square w-full max-w-[34em] mx-auto min-w-0" />
          <div role="group" aria-label="Show the mark as" className="mx-auto mt-4 flex max-w-[34em] flex-wrap justify-center gap-2">
            {chapters.map((c) => {
              const m = MODE_BY_CHAPTER[c.id];
              const on = chosen === m;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChosen(m)}
                  className={`min-h-11 rounded-full px-4 py-2 text-sm transition-colors ${on ? "bg-inverse text-inverse-foreground" : "bg-surface hover:bg-ghost"}`}
                >
                  <span className={on ? "" : "text-brand"}>{c.title[0]}</span>
                  {c.title.slice(1)}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="mx-auto mt-4 max-w-[34em] text-center text-base text-muted-foreground">
            {CAPTION[mode]}
          </p>
        </div>
        <div className="lg:col-span-6 min-w-0">
          <h2 id="intersection-title" className={headerStyle}>
            <Dotted text={intersection.title} />
          </h2>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl">{intersection.body}</p>
          <ol className="mt-10 border-t border-border" onPointerLeave={() => setPreview(null)}>
            {chapters.map((c) => {
              const m = MODE_BY_CHAPTER[c.id];
              const lit = mode === m;
              return (
                <li key={c.id} className="border-b border-border">
                  <a
                    href={`#${c.id}`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(m)}
                    onFocus={() => setPreview(m)}
                    onBlur={() => setPreview(null)}
                    className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-5"
                  >
                    <span className={`flex items-baseline gap-3 text-2xl transition lg:text-3xl ${lit ? "translate-x-2" : "group-hover:translate-x-2"}`}>
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 self-center rounded-full bg-gradient-to-br from-brand to-brand-end transition ${lit ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                      />
                      <span>
                        <span className="text-brand">{c.title[0]}</span>
                        {c.title.slice(1)}
                      </span>
                    </span>
                    <span className="text-base text-muted-foreground sm:ml-auto">{c.question}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
