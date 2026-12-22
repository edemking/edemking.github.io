import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Dotted } from "@/components/brand/Dot";
import FeaturedWork, { type FeaturedItem } from "@/components/home/FeaturedWork";
import HeroDotReveal from "@/components/home/HeroDotReveal";
import LittleThings from "@/components/home/LittleThings";
import Piano from "@/components/home/Piano";
import PlaylistCard from "@/components/home/PlaylistCard";
import ScrollStory from "@/components/home/ScrollStory";
import ThreeQuestions from "@/components/home/ThreeQuestions";
import LivingBusiness from "@/experiences/business/LivingBusiness";
import { displaySerif } from "@/lib/fonts";
import type { Chapter, HomeContent, HomeLink, Profile } from "@/content/types";

/**
 * The homepage as a story in three chapters: Design, Engineering and
 * Nuanced experience. Their initials, D, E and N, are David's, and are set
 * in brand purple wherever the three titles appear, echoing the hero. This
 * is a server component; only the small islands it renders (the hero, the
 * 3D mark, the work selector, the living business, the little things and the piano)
 * ship JavaScript.
 */

const chapterTitle = `${displaySerif.className} text-5xl sm:text-6xl lg:text-7xl leading-[1.05]`;

/** A plain text link with an arrow: the one call-to-action style in the chapters. */
function ChapterLink({ link }: { link: HomeLink }) {
  const newTab = link.external && !link.href.startsWith("mailto:");
  const className =
    "group inline-flex items-center gap-2 border-b border-foreground/30 pb-1 text-lg transition-colors hover:border-brand hover:text-brand";
  const inner = (
    <>
      {link.label}
      <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );
  return link.external ? (
    <a href={link.href} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined} className={className}>
      {inner}
    </a>
  ) : (
    <Link href={link.href} className={className}>
      {inner}
    </Link>
  );
}

/** A chapter title with its initial in brand purple: D, E and N spell David Edem Ndanu. */
function Initialled({ text, dotted = false }: { text: string; dotted?: boolean }) {
  return (
    <>
      <span className="text-brand">{text[0]}</span>
      {dotted ? <Dotted text={text.slice(1)} /> : text.slice(1)}
    </>
  );
}

function ChapterIntro({ chapter }: { chapter: Chapter }) {
  return (
    <>
      <p data-reveal className="text-sm text-muted-foreground">
        <span className="tabular-nums text-brand">{chapter.number}</span> · {chapter.question}
      </p>
      <h2 data-reveal id={`${chapter.id}-title`} className={`mt-4 ${chapterTitle}`}>
        <Initialled text={chapter.title} dotted />
      </h2>
      {chapter.body.map((paragraph) => (
        <p data-reveal key={paragraph} className="mt-6 max-w-[60ch] text-lg text-muted-foreground first-of-type:text-foreground">
          {paragraph}
        </p>
      ))}
    </>
  );
}

/** Design: three products, each staged in its own way. */
function DesignChapter({ chapter, featured }: { chapter: Chapter; featured: FeaturedItem[] }) {
  return (
    <section id={chapter.id} data-chapter aria-labelledby={`${chapter.id}-title`} className="scroll-mt-28 px-4 lg:px-20 py-24 lg:py-36">
      <div className="max-w-3xl">
        <ChapterIntro chapter={chapter} />
      </div>
      <div className="mt-14 lg:mt-20">
        <FeaturedWork items={featured} />
      </div>
      {chapter.link && (
        <div className="mt-14">
          <ChapterLink link={chapter.link} />
        </div>
      )}
    </section>
  );
}

/** Engineering: a whole business running as one system, which the visitor can disrupt. */
function EngineeringChapter({ chapter }: { chapter: Chapter }) {
  const [lead, ...rest] = chapter.body;
  return (
    <section id={chapter.id} data-chapter aria-labelledby={`${chapter.id}-title`} className="scroll-mt-0 overflow-hidden bg-surface-soft py-24 lg:pt-0 lg:pb-28">
      <LivingBusiness>
        <div className="lg:max-w-[21rem] [&_h2]:whitespace-nowrap">
          <ChapterIntro chapter={{ ...chapter, body: [lead] }} />
        </div>
      </LivingBusiness>
      <div className="mt-14 flex flex-col gap-8 px-4 lg:mt-10 lg:flex-row lg:items-end lg:justify-between lg:px-20">
        {rest.map((paragraph) => (
          <p data-reveal key={paragraph} className="max-w-[60ch] text-lg text-muted-foreground">
            {paragraph}
          </p>
        ))}
        {chapter.link && (
          <div data-reveal className="shrink-0">
            <ChapterLink link={chapter.link} />
          </div>
        )}
      </div>
    </section>
  );
}

/** Nuanced experience: the details, the words David works by, then the music. */
function NuanceChapter({ chapter, profile }: { chapter: Chapter; profile: Profile }) {
  return (
    <section id={chapter.id} data-chapter aria-labelledby={`${chapter.id}-title`} className="scroll-mt-28 px-4 lg:px-20 py-24 lg:py-36">
      <div className="max-w-3xl">
        <ChapterIntro chapter={chapter} />
      </div>

      <div data-reveal className="mt-16 lg:mt-20">
        <LittleThings />
      </div>

      <figure data-reveal className="mt-24 border-t border-border pt-16 lg:mt-32 lg:pt-24">
        <blockquote className={`${displaySerif.className} max-w-5xl text-4xl sm:text-5xl lg:text-7xl leading-[1.08]`}>
          <p>
            {profile.motivation.quote.split(", ").map((part, i, parts) => (
              <span key={part} className="sm:block">
                {i < parts.length - 1 ? `${part}, ` : part.slice(0, -1)}
                {i === parts.length - 1 && <span className="text-brand">{part.slice(-1)}</span>}
              </span>
            ))}
          </p>
        </blockquote>
        <figcaption className="mt-8 flex items-center gap-4 text-lg">
          <span aria-hidden="true" className="h-px w-10 bg-brand" />
          <span>
            {profile.motivation.author}
            <span className="text-muted-foreground">, {profile.motivation.relation.toLowerCase()}</span>
          </span>
        </figcaption>
      </figure>

      <div className="mt-24 grid gap-12 border-t border-border pt-12 lg:mt-32 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h3 className="text-2xl">Away from work</h3>
          {chapter.aside && <p className="mt-4 max-w-[48ch] text-lg text-muted-foreground">{chapter.aside}</p>}
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <p className="mb-4 text-sm text-muted-foreground">What I listen to while I build</p>
          <PlaylistCard tracks={profile.playlist} />
        </div>
        <div className="lg:col-span-12">
          <Piano />
        </div>
      </div>

      {chapter.link && (
        <div className="mt-16">
          <ChapterLink link={chapter.link} />
        </div>
      )}
    </section>
  );
}

export default function HomeView({ home, profile, featured }: { home: HomeContent; profile: Profile; featured: FeaturedItem[] }) {
  const [design, engineering, nuance] = home.chapters;

  return (
    <>
      <ScrollStory />

      {/* Hero: the headline becomes David's name, then its dot opens onto his portrait */}
      <HeroDotReveal hero={home.hero} profile={profile} />

      {/* Where the three chapters meet: the 3D mark answers each question */}
      <ThreeQuestions intersection={home.intersection} chapters={home.chapters} />

      <DesignChapter chapter={design} featured={featured} />
      <EngineeringChapter chapter={engineering} />
      <NuanceChapter chapter={nuance} profile={profile} />
    </>
  );
}
