"use client";

import { useSyncExternalStore } from "react";
import { MODE_EVENT, readMode, writeMode, type Mode } from "@/lib/mode";

function subscribe(onChange: () => void) {
  window.addEventListener(MODE_EVENT, onChange);
  // Another tab changed the mode.
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(MODE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The current mode. Server render and first hydration use "experience". */
export function useMode(): [Mode, (mode: Mode) => void] {
  const mode = useSyncExternalStore(subscribe, readMode, () => "experience" as Mode);
  return [mode, writeMode];
}
