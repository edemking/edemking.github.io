import localFont from "next/font/local";

/**
 * Brand typefaces, declared once. Import these instead of calling
 * `localFont` inside components, so each file is only loaded once. All of
 * them are under the SIL Open Font License, kept beside the files.
 */
/** Hanken Grotesk Light: everything people read. */
export const bodySans = localFont({
  src: "../app/fonts/hanken-grotesk/HankenGrotesk-Light.woff2",
  display: "swap",
  variable: "--font-body",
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

const serifExtraLight = localFont({
  src: "../app/fonts/source-serif-4/SourceSerif4-ExtraLight.woff2",
  display: "swap",
});

const serifLight = localFont({
  src: "../app/fonts/source-serif-4/SourceSerif4-Light.woff2",
  display: "swap",
});

/** Source Serif 4 is set a little tighter, as large type needs. */
const tight = "tracking-[-0.02em]";

/** Source Serif 4 ExtraLight: hero and large statements. */
export const displayThin = { className: `${serifExtraLight.className} ${tight}` };

/** Source Serif 4 Light: project titles. */
export const displayLight = { className: `${serifLight.className} ${tight}` };

export const figtreeBoldClass = "[font-family:var(--font-figtree-bold),sans-serif]";
