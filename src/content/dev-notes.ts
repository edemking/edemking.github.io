import type { DevNoteEntry } from "./types";

/**
 * Developer Mode notes. Each note describes only what the linked code does.
 * This module is a separate chunk: pages load it only in Developer Mode,
 * and /how-its-built renders all of it as plain text.
 */
export const REPO_URL = "https://github.com/edemking/edemking.github.io";

export const devNotes: DevNoteEntry[] = [
  {
    id: "home.hero",
    title: "A server-rendered page with small islands",
    technique: "React Server Components",
    body: [
      "The homepage is a server component, prerendered to static HTML at build time. Only the interactive parts ship JavaScript: the 3D logo, the scroll motion, the chapter index, the carousel and a few entrance animations.",
      "Copy comes from a content file read through one loader, so a CMS or API can replace the files later without touching the page.",
    ],
    files: ["src/views/HomeView.tsx", "src/content/home.ts", "src/lib/content.ts"],
    budget: "Homepage first-load JavaScript: 165 kB (budget 180 kB), measured with next build",
  },
  {
    id: "home.logo",
    title: "The 3D mark, extruded in the browser",
    technique: "three.js + React Three Fiber",
    body: [
      "There is no model file. The two vector paths of the Devedem mark are parsed and extruded with bevels at runtime, and each vertex is coloured along the brand gradient.",
      "The flat SVG paints first. The three.js chunk loads only when the logo nears the screen and the device passes a capability check: no reduced motion, no data saver, at least 4 GB of memory and 4 CPU cores, and WebGL available.",
      "Rendering stops off-screen. If the frame rate stays under 30 fps for two seconds, the flat mark comes back. Time in a hidden tab does not count against the device.",
    ],
    files: ["src/experiences/logo/LogoIsland.tsx", "src/experiences/logo/LogoScene.tsx", "src/lib/device.ts", "src/lib/brand/mark.ts"],
  },
  {
    id: "home.chapters",
    title: "Scroll story without a scroll-jacking library on first load",
    technique: "GSAP ScrollTrigger, loaded late",
    body: [
      "Each chapter is plain HTML. After the page is interactive, GSAP and ScrollTrigger are imported and attach two effects: the chapter number drifts with the scroll, and the text rises in once.",
      "Visitors who ask for reduced motion never download GSAP and read the same chapters as a normal page. ScrollTrigger is kept in step with the Lenis smooth scroll used on mouse and trackpad devices.",
    ],
    files: ["src/components/home/ScrollStory.tsx", "src/components/providers/SmoothScroll.tsx"],
  },
  {
    id: "home.chapter-nav",
    title: "Which chapter am I in?",
    technique: "IntersectionObserver",
    body: [
      "The sticky index marks a chapter as current while it crosses the middle of the screen, using an observer with a -50% root margin. It follows the scroll position, so it works the same with motion turned off.",
    ],
    files: ["src/components/home/ChapterNav.tsx"],
  },
  {
    id: "home.work",
    title: "A banner and a carousel that wait for you",
    technique: "CSS animation, scroll snap",
    body: [
      "The Select Work banner is a CSS animation over two copies of the same content, so it costs no JavaScript per frame. It pauses on hover, on focus and with its pause button, and it holds still for reduced motion.",
      "The project carousel never moves by itself. It is a native horizontal list with scroll snapping; the buttons scroll by one card and disable themselves at either end. Each card is one link with a visible title.",
    ],
    files: ["src/components/animations/Marquee.tsx", "src/components/home/WorkCarousel.tsx", "src/components/main/ProjectPreviewCard.tsx"],
  },
  {
    id: "home.playlist",
    title: "No third-party requests until you ask",
    technique: "Click-to-load embed",
    body: [
      "The Spotify players are not on the page when it loads. A button stands in for them, and the iframes are created only when it is pressed, so the homepage makes no requests to Spotify on its own.",
    ],
    files: ["src/components/home/PlaylistCard.tsx"],
  },
  {
    id: "site.modes",
    title: "Experience Mode and Developer Mode",
    technique: "useSyncExternalStore",
    body: [
      "The mode is an attribute on the html element, set by a small inline script before the page paints, and saved in localStorage. Components read it through useSyncExternalStore, so every note on the page switches at once and other tabs follow.",
      "These notes are a separate JavaScript chunk that loads only when Developer Mode is turned on.",
    ],
    files: ["src/lib/mode.ts", "src/components/providers/useMode.ts", "src/components/dev/DevNote.tsx"],
  },
  {
    id: "site.theme",
    title: "Light and dark without a flash",
    technique: "Design tokens, inline script",
    body: [
      "Colours are CSS custom properties with a light set and a dark set. An inline script picks the saved theme, or the system setting, before the first paint, so the page never flashes the wrong one.",
    ],
    files: ["src/app/globals.css", "src/lib/theme.ts", "src/components/providers/ThemeToggle.tsx"],
  },
  {
    id: "case.template",
    title: "Case studies written in MDX",
    technique: "MDX, static generation",
    body: [
      "Each case study is an MDX file: prose with components where the story needs them. A registry holds the facts (role, stack, year) and the client approval. Only approved case studies get a page; drafts are not built.",
    ],
    files: ["src/content/case-studies/registry.ts", "src/app/work/[slug]/page.tsx", "src/mdx-components.tsx"],
  },
  {
    id: "case.simulator",
    title: "A simulator, not a copy of the product",
    technique: "Lazy island, fictional seed data",
    body: [
      "The demo is a small React model of one workflow, built from invented data that ships with the page. It makes no network requests and touches no client system. Its state stays in this browser and can be reset.",
      "It loads as its own chunk only when it scrolls into view.",
    ],
    files: ["src/experiences/simulators/", "src/content/demo-data/"],
  },
];

export function devNoteUrl(path: string) {
  return `${REPO_URL}/${path.endsWith("/") ? "tree" : "blob"}/main/${path}`;
}
