"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ProjectPreviewCard from "@/components/main/ProjectPreviewCard";
import { useMotionOK } from "@/components/providers/MotionProvider";
import type { Project } from "@/content/types";

/**
 * Selected client websites as a horizontal list. Nothing moves on its own:
 * visitors swipe, scroll, tab through the links or use the buttons.
 */
export default function WorkCarousel({ projects, labelledBy }: { projects: Project[]; labelledBy: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const motionOK = useMotionOK();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setAtStart(list.scrollLeft <= 4);
    setAtEnd(list.scrollLeft + list.clientWidth >= list.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    measure();
    list.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      list.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const step = (direction: 1 | -1) => {
    const list = listRef.current;
    const card = list?.querySelector("li");
    if (!list || !card) return;
    list.scrollBy({ left: direction * (card.getBoundingClientRect().width + 16), behavior: motionOK ? "smooth" : "auto" });
  };

  const buttonClass =
    "grid h-12 w-12 place-items-center rounded-full bg-inverse text-inverse-foreground transition disabled:opacity-30 enabled:hover:bg-brand enabled:hover:text-white";

  return (
    <div>
      <div className="flex justify-end gap-3 px-4 lg:px-20">
        <button type="button" className={buttonClass} onClick={() => step(-1)} disabled={atStart} aria-label="Previous projects">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button type="button" className={buttonClass} onClick={() => step(1)} disabled={atEnd} aria-label="Next projects">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
      <ul
        ref={listRef}
        aria-labelledby={labelledBy}
        className="work-carousel relative mt-6 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 lg:scroll-px-20 px-4 lg:px-20 pb-6"
      >
        {projects.map((project) => (
          <li key={project.slug} className="snap-start shrink-0">
            <ProjectPreviewCard project={project} />
          </li>
        ))}
      </ul>
    </div>
  );
}
