import Image from "next/image";
import type { Project } from "@/content/types";

/**
 * Card for a client website in the homepage carousel. The whole card is one
 * link; the title and summary are always visible, so nothing depends on hover.
 */
export default function ProjectPreviewCard({ project, className = "" }: { project: Project; className?: string }) {
  const preview = project.preview;
  if (!preview) return null;

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} group/project-card relative block w-[18em] sm:w-[32em] rounded-2xl p-5 sm:p-6 text-white transition duration-500 ease-out hover:-translate-y-2 focus-visible:-translate-y-2`}
      style={{ backgroundColor: preview.background }}
    >
      <div className="overflow-hidden rounded-xl">
        <Image
          className="h-auto w-full transition duration-700 ease-out group-hover/project-card:scale-[1.03]"
          src={preview.src}
          alt={project.image.alt}
          width={900}
          height={530}
          unoptimized
        />
      </div>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xl font-bold">{project.title}</p>
          <p className="text-sm text-white/75">{project.summary}</p>
        </div>
        <span className="flex shrink-0 items-center gap-2 text-sm uppercase">
          Visit site
          <span className="sr-only"> (opens in a new tab)</span>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition group-hover/project-card:translate-x-1 group-hover/project-card:-translate-y-1">
            <path d="M7 17L17 7M8 7h9v9" />
          </svg>
        </span>
      </div>
    </a>
  );
}
