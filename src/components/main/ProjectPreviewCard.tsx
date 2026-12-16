import * as React from "react";
import Image from "next/image";
import type { Project } from "@/content/types";

/**
 * Carousel card for a client website. The title and link appear on hover,
 * on keyboard focus, and permanently on touch screens.
 */
const ProjectPreviewCard = ({
  project,
  className = "",
  tabbable = true,
}: {
  project: Project;
  className?: string;
  /** False for the duplicated cards that make the loop seamless. */
  tabbable?: boolean;
}) => {
  const preview = project.preview;
  if (!preview) return null;

  return (
    <div
      className={`${className} w-[20em] sm:w-[35em] p-6 rounded-2xl overflow-hidden group/project-card transition ease-in-out duration-700 hover:translate-y-10`}
      style={{ backgroundColor: preview.background }}
      aria-hidden={tabbable ? undefined : true}
    >
      <div className="w-full h-auto relative z-10 m-auto">
        <Image
          className="object-contain relative transition ease-in-out duration-700 h-auto w-full group-hover/project-card:blur-xl group-focus-within/project-card:blur-xl rounded-2xl m-auto"
          src={preview.src}
          alt={project.image.alt}
          width={900}
          height={530}
          unoptimized
        />
        <div className="absolute top-0 left-0 opacity-0 h-full w-full group-hover/project-card:opacity-100 group-focus-within/project-card:opacity-100 touch:opacity-100 touch:bg-black/45 touch:rounded-2xl flex flex-col justify-center items-center text-center transition ease-in-out duration-700 z-30">
          <p className="text-lg font-bold text-white">{project.title}</p>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={tabbable ? undefined : -1}
            className="flex flex-row items-center gap-2 text-white"
          >
            View Project
            <span className="sr-only"> {project.title} (opens in a new tab)</span>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                fill="currentColor"
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
};

export default ProjectPreviewCard;
