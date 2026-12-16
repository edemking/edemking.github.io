"use client";

import { useEffect, useState } from "react";
import type { Chapter } from "@/content/types";

/**
 * Sticky chapter index. Shows which chapter is on screen; works the same
 * with or without motion, since it only follows the scroll position.
 */
export default function ChapterNav({ chapters }: { chapters: Pick<Chapter, "id" | "number" | "title">[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      // A chapter is "current" while it crosses the middle of the screen.
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [chapters]);

  return (
    <nav aria-label="Chapters" className="chapter-nav">
      <ol className="flex flex-col gap-4">
        {chapters.map((c) => {
          const current = active === c.id;
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-current={current ? "true" : undefined}
                className={`group flex items-center gap-3 text-sm uppercase transition-colors ${current ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-px transition-all duration-500 ${current ? "w-10 bg-gradient-to-r from-brand to-brand-end" : "w-5 bg-current"}`}
                />
                <span className="tabular-nums">{c.number}</span>
                <span>{c.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
