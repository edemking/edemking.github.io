# devedem.com

Portfolio of David Edem Ndanu. Next.js 15 (App Router) with Tailwind CSS 4, exported as a static site.

## Run it

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Update content

All site content lives in `src/content/`. Edit a file, commit, and the site rebuilds on deploy.

| File | What it holds |
| --- | --- |
| `src/content/site.ts` | Site URL, title, description, footer credits |
| `src/content/profile.ts` | Name, role, contact, CV path, headshot, profile links, playlist, motivation |
| `src/content/experience.ts` | Work history and education |
| `src/content/projects.ts` | Client websites (order here = order on the site) |
| `src/content/home.ts` | Homepage copy: hero, the three chapters, and the paths for each kind of visitor |
| `src/content/dev-notes.ts` | Developer Mode notes (also listed in full at `/how-its-built`) |
| `src/content/case-studies/` | Case studies: `registry.ts` for facts and approval, one `.mdx` file per study |
| `src/content/demo-data/` | Invented data for the case-study simulators |

Pages never import these files directly. They read them through `src/lib/content.ts`, so content can later come from a Laravel API by changing that one module.

Add profile links (LinkedIn and others) to `profile.social`: they feed the structured data search and AI engines use.

## Images

Static export turns off Next.js image optimisation, so prepare images before adding them:

```bash
node scripts/optimize-images.mjs path/to/image.png
```

This writes `public/img/<name>.webp` (max 1920 px wide) and prints the dimensions to put in the content file.

## Themes and motion

- Colours are design tokens in `src/app/globals.css` (light in `:root`, dark in `.dark`). Use the token classes (`bg-card`, `bg-surface`, `text-muted-foreground`, `text-brand`…), never hex values in components.
- The visitor's system theme is used until they pick one with the toggle; the choice is saved in `localStorage`.
- Reduced motion is respected site-wide: `MotionProvider` (Framer Motion), `useMotionOK()` for JS loops, and a CSS rule that stops CSS animations. Smooth scrolling (Lenis) runs only on mouse/trackpad devices.
- One owner per kind of motion: GSAP + ScrollTrigger for scroll-driven motion (`src/components/home/ScrollStory.tsx`, loaded after the page is interactive and never with reduced motion), Framer Motion for component state, React Three Fiber's frame loop inside a canvas.
- Anything that moves by itself has a pause button (the marquee, the 3D logo).

## 3D logo

`src/experiences/logo/` extrudes the vector mark (`public/brand/devedem-mark.svg`, paths in `src/lib/brand/mark.ts`) with three.js at runtime, so there is no model file.

- The SVG poster paints first; the three.js chunk loads only when the logo nears the screen and `webglCapability()` in `src/lib/device.ts` allows it (no reduced motion, no data saver, at least 4 GB memory and 4 cores, WebGL available).
- Rendering stops off-screen, and the logo returns to the poster if it runs below 30 fps.
- Test it on a device at `/playground/logo`: it shows the mode, frame rate and pixel ratio. The page is kept out of search results until the Playground launches.

## Experience Mode and Developer Mode

The `</>` switch in the header turns on Developer Mode. It is saved in `localStorage` and set on `<html data-mode>` before paint. Place a note anywhere with `<DevNote id="…" />` and write it in `src/content/dev-notes.ts`. Notes load as a separate chunk only in Developer Mode, and `/how-its-built` lists them all as plain text. A note may only describe what the linked code really does.

## Case studies

Case studies are drafts until the client approves them in writing:

1. Write or edit the study in `src/content/case-studies/<slug>.mdx`. Put `<Simulator />` where the demo should appear.
2. Preview drafts locally: `SHOW_DRAFTS=1 npm run dev`, then open `/work/<slug>`.
3. To publish, fill in `approval` (who approved, the date, where the written approval is kept) and `role` in `registry.ts`. Only then is the page built, listed at `/work`, and added to the sitemap and `llms.txt`.

Never set `SHOW_DRAFTS` on a deploy. Simulators live in `src/experiences/simulators/`, use only `src/content/demo-data/`, and a lint rule blocks any network request from them.

## Search and AI visibility

Generated at build time from the content files:

- Per-page titles, descriptions and canonical URLs (`pageMetadata` in `src/lib/seo.ts`)
- `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/og-image.png`
- JSON-LD: `Person`, `WebSite`, `ProfilePage`, `CollectionPage`, `BreadcrumbList`

When you add a route, add it to `src/app/sitemap.ts` and give its `page.tsx` a `pageMetadata(...)` export.

## Structure

```
src/app/          routes (server components: metadata, JSON-LD, data loading)
src/views/        page bodies
src/experiences/  heavy interactive islands (3D logo, case-study simulators), each lazy-loaded behind a poster
src/components/   shared UI, homepage sections, animations, providers, SEO helpers
src/content/      site content
src/lib/          content loader, fonts, SEO, theme, brand paths, device checks
scripts/          build helpers
```

## Credits

Designed by [Governor](https://degovernor.com). Developed by David Edem Ndanu.
