import Image from "next/image";
import LiveTime from "@/components/LiveTime";
import { TextFade } from "@/components/animations/TextFade";
import { BlurIn } from "@/components/animations/BlurIn";
import { TextGradient } from "@/components/animations/TextGradient";
import ActionButton from "@/components/main/ActionButton";
import ChapterNav from "@/components/home/ChapterNav";
import DevNote from "@/components/dev/DevNote";
import DesignSamples from "@/components/home/DesignSamples";
import PlaylistCard from "@/components/home/PlaylistCard";
import ScrollStory from "@/components/home/ScrollStory";
import WorkCarousel from "@/components/home/WorkCarousel";
import WorkMarquee from "@/components/home/WorkMarquee";
import LogoIsland from "@/experiences/logo/LogoIsland";
import { recklessThin } from "@/lib/fonts";
import type { Chapter, EducationItem, ExperienceItem, HomeContent, HomeLink, Profile, Project } from "@/content/types";

/**
 * The homepage as a story in three chapters: Design, Engineering and Human
 * experience. This is a server component; only the small islands it
 * renders (motion, the 3D logo, the carousel) ship JavaScript.
 */

const headerStyle = `${recklessThin.className} text-4xl sm:text-5xl lg:text-7xl text-wrap`;

function CardHeading({ children }: { children: string }) {
  return (
    <h3 className="uppercase text-xl">
      <TextGradient content={children} className="" />
    </h3>
  );
}

function ChapterLink({ link }: { link: HomeLink }) {
  return (
    <ActionButton
      link={link.href}
      name={link.label}
      target={link.external && !link.href.startsWith("mailto:") ? "_blank" : undefined}
      className="font-bold"
    />
  );
}

function EngineeringEvidence({ experience, education }: { experience: ExperienceItem[]; education: EducationItem[] }) {
  return (
    <div className="grid grid-cols-12 gap-5 text-xl">
      <div className="col-span-12 lg:col-span-7 my-card bg-surface-soft p-5 px-6">
        <CardHeading>Experience</CardHeading>
        <ol className="mt-2">
          {experience.map((exp) => (
            <li key={`${exp.company}-${exp.period}`} className="border-b border-b-border last:border-b-0 grid grid-cols-12 gap-3 py-5">
              <p className="col-span-4 text-muted-foreground text-base">{exp.period}</p>
              <div className="col-span-8">
                <p className="text-foreground">{exp.role}</p>
                <p className="text-muted-foreground text-base">
                  {exp.company} · {exp.arrangement}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="col-span-12 lg:col-span-5 my-card bg-surface-soft p-5 px-6 self-start">
        <CardHeading>Education</CardHeading>
        {education.map((edu) => (
          <div key={edu.qualification} className="mt-5 grid grid-cols-12 gap-3">
            <p className="col-span-4 text-muted-foreground text-base">{edu.period}</p>
            <div className="col-span-8">
              <p className="text-foreground">{edu.qualification}</p>
              <p className="text-muted-foreground mb-4 text-base">{edu.institution}</p>
              {edu.honours && <p className="text-sm">{edu.honours}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HumanEvidence({ profile }: { profile: Profile }) {
  return (
    <div className="grid grid-cols-12 gap-5 text-xl">
      <figure className="col-span-12 lg:col-span-6 my-card bg-surface-soft p-5 px-6 flex flex-col justify-between gap-8">
        <CardHeading>Motivation</CardHeading>
        <blockquote className="text-foreground font-semibold text-2xl">
          <p>&ldquo;{profile.motivation.quote}&rdquo;</p>
        </blockquote>
        <figcaption className="text-right">
          <TextGradient content={`- ${profile.motivation.author}`} className="" />
          <span className="block mt-2">
            <span className="bg-surface rounded-full py-1 px-3 text-base">{profile.motivation.relation} 😅</span>
          </span>
        </figcaption>
      </figure>
      <div className="col-span-12 lg:col-span-6 my-card bg-surface-soft p-5 px-6">
        <CardHeading>My playlist</CardHeading>
        <div className="mt-5">
          <PlaylistCard tracks={profile.playlist} />
        </div>
        <DevNote id="home.playlist" className="mt-5" />
      </div>
    </div>
  );
}

function ChapterSection({ chapter, children }: { chapter: Chapter; children: React.ReactNode }) {
  const titleId = `${chapter.id}-title`;
  return (
    <section id={chapter.id} data-chapter aria-labelledby={titleId} className="scroll-mt-28 border-t border-border py-20 lg:py-32">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-12">
        <div className="xl:col-span-5 min-w-0">
          <p
            data-chapter-number
            aria-hidden="true"
            className={`${recklessThin.className} text-[6rem] lg:text-[9rem] leading-none text-transparent bg-gradient-to-r from-brand-soft-start to-brand-soft-end bg-clip-text`}
          >
            {chapter.number}
          </p>
          <p data-reveal className="mt-6 uppercase text-sm text-muted-foreground">
            Chapter {chapter.number} · {chapter.question}
          </p>
          <h2 data-reveal id={titleId} className={`${headerStyle} mt-3`}>
            {chapter.title}
          </h2>
          {chapter.body.map((paragraph) => (
            <p data-reveal key={paragraph} className="mt-5 text-lg text-muted-foreground max-w-xl">
              {paragraph}
            </p>
          ))}
          {chapter.link && (
            <div data-reveal className="mt-8">
              <ChapterLink link={chapter.link} />
            </div>
          )}
        </div>
        <div className="xl:col-span-7 min-w-0">{children}</div>
      </div>
    </section>
  );
}

export default function HomeView({
  home,
  profile,
  experience,
  education,
  previews,
}: {
  home: HomeContent;
  profile: Profile;
  experience: ExperienceItem[];
  education: EducationItem[];
  previews: Project[];
}) {
  const evidence: Record<string, React.ReactNode> = {
    design: <DesignSamples />,
    engineering: <EngineeringEvidence experience={experience} education={education} />,
    "human-experience": <HumanEvidence profile={profile} />,
  };

  return (
    <>
      <ScrollStory />

      {/* Hero */}
      <section aria-labelledby="hero-title" className="px-4 lg:px-20">
        <div className="banner pt-5 pb-0 h-screen overflow-hidden">
          <div className="grid grid-cols-12 h-full">
            <div className="col-span-12 lg:col-span-5 relative h-full text-center lg:text-left pt-[11vh] lg:pt-[30vh]">
              <TextFade direction="up" className="pt-0 pb-5 items-center space-y-0">
                <h1 id="hero-title" className={headerStyle}>
                  {home.hero.lines.map((line) => (
                    <span key={line} className="block">
                      {line}{" "}
                    </span>
                  ))}
                </h1>
                <div className="w-full mt-8 lg:mt-6">
                  <p className="text-lg lg:text-xl max-w-md mx-auto lg:mx-0">{home.hero.intro}</p>
                  <p className="uppercase mt-4 text-sm text-muted-foreground">{home.hero.role}</p>
                </div>
              </TextFade>

              <div className="lg:absolute lg:bottom-5 py-5 text-center lg:text-left">
                <p className="text-brand text-2xl">
                  <TextGradient content="Hello, David Here!" className="" />
                </p>
                <BlurIn>
                  <LiveTime timeZone={profile.timeZone} />
                </BlurIn>
              </div>
            </div>
            <div className="col-span-12 lg:col-span-7 relative h-full">
                <BlurIn>
                  <div className="group/headshot relative h-full w-full">
                    <Image
                      className="h-auto w-5/6 lg:w-[50vw] grayscale group-hover/headshot:grayscale-0 transition ease-in-out duration-1000 absolute bottom-0 left-[50%] transform translate-x-[-50%] z-20"
                      src={profile.headshot.src}
                      alt={profile.headshot.alt}
                      width={profile.headshot.width}
                      height={profile.headshot.height}
                      sizes="(max-width: 1024px) 83vw, 50vw"
                      unoptimized
                      priority
                    />
                    <div aria-hidden="true" className="w-[20em] h-[20em] lg:w-[35em] lg:h-[35em] absolute bottom-[5vh] lg:bottom-[25vh] left-[8vw] bg-foreground rounded-full opacity-[3%] z-10"></div>
                    <BlurIn
                      delay={1.5}
                      aria-hidden="true"
                      className="hidden sm:flex flex-col text-xs uppercase absolute bottom-15 -right-2 justify-center text-center gap-3"
                    >
                      {"scroll".split("").map((text, index) => {
                        return (
                          <span key={index} className="-my-1 font-bold">
                            {text}
                          </span>
                        );
                      })}
                      <svg
                        className="my-4"
                        width="44"
                        height="44"
                        viewBox="0 0 44 44"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clipPath="url(#clip0_26_5)">
                          <path
                            d="M22.3369 7.04976e-08H21.6631C19.9016 -0.00018053 18.1574 0.346637 16.5299 1.02065C14.9025 1.69465 13.4238 2.68265 12.1782 3.92821C10.9327 5.17377 9.94465 6.65249 9.27065 8.27993C8.59664 9.90737 8.24982 11.6516 8.25 13.4131V30.5869C8.24982 32.3484 8.59664 34.0926 9.27065 35.7201C9.94465 37.3475 10.9327 38.8262 12.1782 40.0718C13.4238 41.3173 14.9025 42.3053 16.5299 42.9794C18.1574 43.6534 19.9016 44.0002 21.6631 44H22.3369C24.0984 44.0002 25.8426 43.6534 27.4701 42.9794C29.0975 42.3053 30.5762 41.3173 31.8218 40.0718C33.0674 38.8262 34.0553 37.3475 34.7294 35.7201C35.4034 34.0926 35.7502 32.3484 35.75 30.5869V13.4131C35.7502 11.6516 35.4034 9.90737 34.7294 8.27993C34.0553 6.65249 33.0674 5.17377 31.8218 3.92821C30.5762 2.68265 29.0975 1.69465 27.4701 1.02065C25.8426 0.346637 24.0984 -0.00018053 22.3369 7.04976e-08ZM34.375 30.4246C34.375 37.1621 28.9135 42.625 22.1746 42.625H21.824C20.2219 42.625 18.6355 42.3094 17.1553 41.6963C15.6752 41.0831 14.3303 40.1844 13.1975 39.0515C12.0647 37.9186 11.1662 36.5736 10.5532 35.0934C9.94022 33.6132 9.62482 32.0267 9.625 30.4246V13.5754C9.62482 11.9731 9.94027 10.3866 10.5533 8.90628C11.1664 7.42598 12.0651 6.08095 13.198 4.948C14.331 3.81506 15.676 2.91639 17.1563 2.30333C18.6366 1.69027 20.2231 1.37482 21.8254 1.375H22.176C28.9135 1.375 34.375 6.8365 34.375 13.5754V30.4246Z"
                            fill="currentColor"
                          />
                          <path
                            d="M22.2558 8.25H21.7429C21.0816 8.25036 20.4475 8.51331 19.9801 8.98103C19.5126 9.44876 19.25 10.083 19.25 10.7443V19.5071C19.25 20.8835 20.3665 22 21.7443 22H22.2571C22.9184 21.9996 23.5525 21.7367 24.0199 21.269C24.4874 20.8012 24.75 20.167 24.75 19.5057V10.7443C24.75 10.0827 24.4872 9.44831 24.0195 8.98055C23.5517 8.51279 22.9173 8.25 22.2558 8.25ZM23.375 19.25C23.375 19.6147 23.2301 19.9644 22.9723 20.2223C22.7144 20.4801 22.3647 20.625 22 20.625C21.6353 20.625 21.2856 20.4801 21.0277 20.2223C20.7699 19.9644 20.625 19.6147 20.625 19.25V11C20.625 10.6353 20.7699 10.2856 21.0277 10.0277C21.2856 9.76987 21.6353 9.625 22 9.625C22.3647 9.625 22.7144 9.76987 22.9723 10.0277C23.2301 10.2856 23.375 10.6353 23.375 11V19.25Z"
                            fill="currentColor"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_26_5">
                            <rect width="44" height="44" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                      <svg
                        className="animate-bounce"
                        width="44"
                        height="8"
                        viewBox="0 0 14 8"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M0.305001 0.306005C0.109225 0.502117 -0.000732422 0.7679 -0.000732422 1.04501C-0.000732422 1.32211 0.109225 1.58789 0.305001 1.78401L6.209 7.69401C6.437 7.92201 6.745 8.02401 7.043 7.99601C7.313 7.99601 7.582 7.89501 7.787 7.69001L13.694 1.78301C13.791 1.68602 13.8679 1.57089 13.9204 1.44418C13.9729 1.31747 13.9999 1.18166 13.9999 1.04451C13.9999 0.907354 13.9729 0.771545 13.9204 0.644833C13.8679 0.518121 13.791 0.402987 13.694 0.306005C13.597 0.209024 13.4819 0.132095 13.3552 0.0796089C13.2285 0.0271231 13.0927 0.000108716 12.9555 0.000108719C12.8183 0.000108722 12.6825 0.0271231 12.5558 0.0796089C12.4291 0.132095 12.314 0.209024 12.217 0.306005L6.997 5.52601L1.781 0.306005C1.68413 0.209008 1.56909 0.132057 1.44246 0.0795555C1.31583 0.0270535 1.18009 3.05176e-05 1.043 3.05176e-05C0.905916 3.05176e-05 0.770176 0.0270535 0.643544 0.0795555C0.516911 0.132057 0.40187 0.209008 0.305001 0.306005Z"
                          fill="currentColor"
                        />
                      </svg>
                    </BlurIn>
                  </div>
                </BlurIn>
            </div>
          </div>
        </div>
      </section>
      <div className="px-4 lg:px-20">
        <DevNote id="home.hero" className="max-w-3xl" />
      </div>

      {/* Where the three chapters meet, with the 3D mark */}
      <section aria-labelledby="intersection-title" className="px-4 lg:px-20 py-24 lg:py-40">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <LogoIsland className="lg:col-span-6 aspect-square w-full max-w-[34em] mx-auto min-w-0" />
          <div className="lg:col-span-6 min-w-0">
            <p className="section-name-pill inline-block py-2 px-6 rounded-full text-sm font-extrabold uppercase">The Devedem idea</p>
            <h2 id="intersection-title" className={`${headerStyle} mt-8`}>
              {home.intersection.title}
            </h2>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">{home.intersection.body}</p>
            <ol className="mt-10 border-t border-border">
              {home.chapters.map((c) => (
                <li key={c.id} className="border-b border-border">
                  <a href={`#${c.id}`} className="group flex items-baseline gap-5 py-4 text-2xl lg:text-3xl">
                    <span className="text-sm tabular-nums text-muted-foreground">{c.number}</span>
                    <span className="transition group-hover:translate-x-2">{c.title}</span>
                    <span className="ml-auto hidden sm:inline text-sm uppercase text-muted-foreground">{c.question}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <DevNote id="home.logo" className="mt-10 max-w-3xl" />
      </section>

      {/* The three chapters */}
      <div className="px-4 lg:px-20 lg:grid lg:grid-cols-12 lg:gap-8">
        <aside className="hidden lg:block lg:col-span-2">
          <div className="sticky top-36 pt-24">
            <ChapterNav chapters={home.chapters.map(({ id, number, title }) => ({ id, number, title }))} />
          </div>
        </aside>
        <div className="lg:col-span-10">
          <div className="grid gap-5 md:grid-cols-2 empty:hidden">
            <DevNote id="home.chapters" />
            <DevNote id="home.chapter-nav" />
          </div>
          {home.chapters.map((chapter) => (
            <ChapterSection key={chapter.id} chapter={chapter}>
              {evidence[chapter.id]}
            </ChapterSection>
          ))}
        </div>
      </div>

      {/* Selected work */}
      <section aria-labelledby="work-title" className="pt-12 pb-10">
        <h2 id="work-title" className="sr-only">
          Selected work
        </h2>
        <WorkMarquee />
        <div className="mt-6">
          <WorkCarousel projects={previews} labelledBy="work-title" />
        </div>
        <div className="px-4 lg:px-20">
          <DevNote id="home.work" className="mt-6 max-w-3xl" />
        </div>
      </section>

      {/* Paths for each kind of visitor */}
      <section aria-labelledby="audiences-title" className="px-4 lg:px-20 py-24 lg:py-32">
        <h2 id="audiences-title" className={headerStyle}>
          {home.audiences.title}
        </h2>
        <p className="mt-5 text-lg text-muted-foreground max-w-xl">{home.audiences.intro}</p>
        <ul className="mt-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {home.audiences.items.map((a) => (
            <li key={a.id} className="my-card bg-surface-soft p-6 flex flex-col">
              <h3 className="text-2xl">{a.title}</h3>
              <p className="mt-3 text-muted-foreground grow">{a.body}</p>
              <ul className="mt-6 flex flex-col gap-2">
                {a.links.map((l) => {
                  const newTab = l.external && !l.href.startsWith("mailto:");
                  return (
                    <li key={l.href + l.label}>
                      <a
                        href={l.href}
                        target={newTab ? "_blank" : undefined}
                        rel={newTab ? "noopener noreferrer" : undefined}
                        className="group inline-flex items-center gap-2 uppercase text-sm font-bold"
                      >
                        <span className="h-2 w-2 rounded-full bg-gradient-to-r from-brand to-brand-end" aria-hidden="true" />
                        <span className="underline-offset-4 group-hover:underline">{l.label}</span>
                        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
