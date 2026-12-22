export type Theme = "light" | "dark";
export const THEME_STORAGE_KEY = "devedem-theme";

/**
 * Runs before first paint (inlined in <head>) so the page never flashes
 * the wrong theme. A saved choice wins; otherwise the system setting.
 */
export const themeInitScript = `(function(){try{var k='${THEME_STORAGE_KEY}';var s=localStorage.getItem(k);var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}document.documentElement.classList.add('dots-ready');})();`;
