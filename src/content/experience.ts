import type { EducationItem, ExperienceItem } from "./types";

/**
 * Private working record. Not rendered or exported while titles, dates and
 * employers are reconciled with the CV; About shows the selected journey.
 */
export const experience: ExperienceItem[] = [
  { period: "2024 - Present", role: "Senior Software Engineer", company: "Diba Marketing Partners", arrangement: "Remote" },
  { period: "2023 - 2024", role: "Senior Software Engineer", company: "Horizon Info Labs", arrangement: "Remote" },
  { period: "2023 - Present", role: "Senior Software Engineer", company: "Estate Masters", arrangement: "Hybrid" },
  { period: "2022 - 2023", role: "Chief Operating Officer", company: "Gemini Management Services", arrangement: "Full time" },
  { period: "2021 - 2022", role: "Software Engineer", company: "Dogara Micro-Credit Services", arrangement: "Full time" },
  { period: "2018 - 2021", role: "Web Developer", company: "Bitsweaver Limited", arrangement: "Full time" },
];

export const education: EducationItem[] = [
  // Start year and honours wording are awaiting confirmation; only the graduation year is published.
  {
    period: "2018",
    qualification: "BSc in Information Technology",
    institution: "Accra Institute of Technology",
  },
];
