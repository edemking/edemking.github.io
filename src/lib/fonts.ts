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

const serifRegular = localFont({
  src: "../app/fonts/source-serif-4/SourceSerif4-Regular.woff2",
  display: "swap",
});

/**
 * Source Serif 4 Regular, in its large-size drawing: every headline and
 * title. Set a little tighter, as large type needs.
 */
export const displaySerif = { className: `${serifRegular.className} tracking-[-0.02em]` };

export const figtreeBoldClass = "[font-family:var(--font-figtree-bold),sans-serif]";
