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
| `src/content/site.ts` | Site URL, title, description, footer note |
| `src/content/profile.ts` | Name, role, contact, CV path, headshot, profile links, playlist, motivation |
| `src/content/experience.ts` | Education |
| `src/content/about.ts` | About page copy: story, interests, selected journey, services, tools and FAQ |
| `src/content/projects.ts` | Products and client websites (order here = order on the site) |
| `src/content/home.ts` | Homepage copy: hero and the three chapters |
| `src/content/case-studies/` | Case studies: `registry.ts` for facts, one `.mdx` file per study |
| `src/content/demo-data/` | Invented data for the case-study simulators |

Pages never import these files directly. They read them through `src/lib/content.ts`, so content can later come from a Laravel API by changing that one module.

Set `profile.cvPath` to show a CV link in the footer.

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

`src/experiences/logo/` extrudes the vector mark (`src/lib/brand/mark.ts`) with three.js in the browser. The SVG shows first and stays if the device is slow, saves data or prefers reduced motion. `/playground/logo` shows the mode and frame rate on the current device.

## Case studies

1. Write the study in `src/content/case-studies/<slug>.mdx`. Put `<Simulator />` where the demo should appear.
2. Add its facts to `registry.ts` with `published: false`, then preview with `SHOW_DRAFTS=1 npm run dev`.
3. Set `published: true` to build the page and add it to `/work`, the sitemap and `llms.txt`.

Simulators live in `src/experiences/simulators/` and use only the invented data in `src/content/demo-data/`. A lint rule stops them making network requests.

## Search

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
