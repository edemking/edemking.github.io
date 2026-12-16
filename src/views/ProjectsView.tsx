"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { BlurIn } from "@/components/animations/BlurIn";
import SectionTitle from "@/components/main/SectionTitle";
import SectionParagraph from "@/components/main/SectionParagraph";
import { recklessLight, recklessMedium } from "@/lib/fonts";
import type { Project } from "@/content/types";

const projectTitle = `${recklessLight.className} text-2xl lg:text-4xl`;
const projectDesc = "text-sm lg:text-xl";

function ProjectCard({ project, featured }: { project: Project; featured?: boolean }) {
  return (
    <article className={`my-card bg-card ${featured ? "p-4 lg:p-16" : "p-4 lg:p-8"}`}>
      <div className="flex flex-col gap-8">
        <Image
          className="rounded-lg object-cover object-center w-full h-auto"
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          sizes={featured ? "(max-width: 1024px) 100vw, 90vw" : "(max-width: 1024px) 100vw, 45vw"}
          priority={featured}
          unoptimized
        />
        <div className="flex flex-row justify-between gap-4">
          <div>
            <h2 className={featured ? projectTitle : `${projectTitle} text-xl lg:text-2xl`}>
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="underline">
                {project.title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </h2>
            <p className={projectDesc}>{project.summary}</p>
          </div>
          <div className="h-full flex flex-col items-end">
            <div className="px-4 lg:px-6 py-2 bg-surface rounded-full text-foreground flex items-center max-h-max">
              <span className="text-xs lg:text-base whitespace-nowrap">{project.category}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

const ProjectsView = ({ projects }: { projects: Project[] }) => {
  const sectionTitleClass = `${recklessMedium.className} section-title text-8xl lg:text-9xl`;
  const [featured, ...rest] = projects;

  return (
    <div className="grid grid-cols-12">
      <div className="col-span-12 lg:col-span-12 px-6 lg:px-25">
        <div className="banner w-full py-[10em] lg:py-[15em]">
          <div className="flex justify-center h-full">
            <div className="h-full w-full flex justify-center items-center">
              <BlurIn>
                <SectionTitle as="h1" className={sectionTitleClass} content="works" />
                <SectionParagraph
                  className="text-xl lg:text-xl font-light"
                  content="Crafting solutions that resonate with you"
                />
              </BlurIn>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-0 lg:gap-12">
          {featured && (
            <motion.div
              className="col-span-12 mb-2 lg:mb-0"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7, type: "spring", bounce: 0.25 }}
            >
              <ProjectCard project={featured} featured />
            </motion.div>
          )}

          {rest.map((project) => (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              className="col-span-12 lg:col-span-6 my-2 lg:my-0"
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectsView;
