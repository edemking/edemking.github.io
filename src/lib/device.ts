/**
 * Decides whether a device should get a WebGL experience or its poster.
 * Runs in the browser only. Every "no" falls back to the static poster,
 * which shows the same content.
 */
export type Capability = { ok: true } | { ok: false; reason: string };

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function webglCapability(): Capability {
  if (typeof window === "undefined") return { ok: false, reason: "server" };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { ok: false, reason: "reduced motion is on" };
  }

  const nav = navigator as NavigatorExtras;
  if (nav.connection?.saveData) return { ok: false, reason: "data saver is on" };
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) {
    return { ok: false, reason: `low device memory (${nav.deviceMemory} GB)` };
  }
  if ((nav.hardwareConcurrency ?? 8) < 4) {
    return { ok: false, reason: `few CPU cores (${nav.hardwareConcurrency})` };
  }

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return { ok: false, reason: "WebGL is unavailable" };
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return { ok: false, reason: "WebGL is unavailable" };
  }

  return { ok: true };
}
