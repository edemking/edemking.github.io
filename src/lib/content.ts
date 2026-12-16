/**
 * The only door to site content.
 *
 * Every page reads content through these functions. They are async on
 * purpose: today they return the files in `src/content/`, and when the
 * Laravel API exists they will fetch from it instead. Pages do not change.
 */
import { site } from "@/content/site";
import { profile } from "@/content/profile";
import { education, experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { home } from "@/content/home";
import type { EducationItem, ExperienceItem, HomeContent, Profile, Project, SiteConfig } from "@/content/types";

export async function getSite(): Promise<SiteConfig> {
  return site;
}

export async function getProfile(): Promise<Profile> {
  return profile;
}

export async function getExperience(): Promise<ExperienceItem[]> {
  return experience;
}

export async function getEducation(): Promise<EducationItem[]> {
  return education;
}

export async function getHome(): Promise<HomeContent> {
  return home;
}

export async function getProjects(): Promise<Project[]> {
  return projects;
}

/** Projects that have a homepage carousel card, in display order. */
export async function getProjectPreviews(): Promise<Project[]> {
  const order = ["diba-delight", "governor", "ulani", "indigin"];
  return order
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is Project => Boolean(p?.preview));
}
