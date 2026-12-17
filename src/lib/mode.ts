/**
 * Experience Mode shows the finished product. Developer Mode adds notes on
 * how each part is built. The choice lives on <html data-mode> and in
 * localStorage, so it survives navigation and reloads.
 */
export type Mode = "experience" | "developer";
export const MODE_STORAGE_KEY = "devedem-mode";
export const MODE_EVENT = "devedem-mode-change";

/** Inlined in <head> with the theme script: sets data-mode before paint. */
export const modeInitScript = `(function(){try{var m=localStorage.getItem('${MODE_STORAGE_KEY}');document.documentElement.dataset.mode=m==='developer'?'developer':'experience';}catch(e){}})();`;

export function readMode(): Mode {
  if (typeof document === "undefined") return "experience";
  return document.documentElement.dataset.mode === "developer" ? "developer" : "experience";
}

export function writeMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Private browsing: the mode still applies for this page view.
  }
  window.dispatchEvent(new Event(MODE_EVENT));
}
