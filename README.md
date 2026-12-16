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

## Search and AI visibility

Generated at build time from the content files:

- Per-page titles, descriptions and canonical URLs (`pageMetadata` in `src/lib/seo.ts`)
- `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/og-image.png`
- JSON-LD: `Person`, `WebSite`, `ProfilePage`, `CollectionPage`, `BreadcrumbList`

When you add a route, add it to `src/app/sitemap.ts` and give its `page.tsx` a `pageMetadata(...)` export.

## Structure

```
src/app/          routes (server components: metadata, JSON-LD, data loading)
src/views/        page bodies (client components)
src/components/   shared UI, animations, providers, SEO helpers
src/content/      site content
src/lib/          content loader, fonts, SEO, theme
scripts/          build helpers
```

## Credits

Designed by [Governor](https://degovernor.com). Developed by David Edem Ndanu.
