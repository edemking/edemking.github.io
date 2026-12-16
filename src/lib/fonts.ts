import localFont from "next/font/local";

/**
 * Brand typefaces, declared once. Import these instead of calling
 * `localFont` inside components, so each file is only loaded once.
 */
export const suisseIntl = localFont({
  src: "../app/fonts/Suisse-Intl-normal-300-100.woff2",
  display: "swap",
  variable: "--font-suisse",
});

export const figtreeBold = localFont({
  src: "../app/fonts/figtree/Figtree-Bold.woff2",
  display: "swap",
  variable: "--font-figtree-bold",
});

export const figtreeBoldItalic = localFont({
  src: "../app/fonts/figtree/Figtree-BoldItalic.woff2",
  display: "swap",
});

/** Reckless Neue Thin: hero and large statements. */
export const recklessThin = localFont({
  src: "../app/fonts/Reckless-Neue-normal-100-100.woff2",
  display: "swap",
});

/** Reckless Neue Light: project titles. */
export const recklessLight = localFont({
  src: "../app/fonts/Reckless-Neue-normal-300-100.otf",
  display: "swap",
});

/** Reckless Neue Medium: section titles. */
export const recklessMedium = localFont({
  src: "../app/fonts/Reckless-Neue-normal-500-100.otf",
  display: "swap",
});

export const figtreeBoldClass = "[font-family:var(--font-figtree-bold),sans-serif]";
