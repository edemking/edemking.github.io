"use client";

import { useMode } from "./useMode";

/** Switches between Experience Mode and Developer Mode. */
export default function ModeToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useMode();
  const developer = mode === "developer";
  const label = developer ? "Developer mode is on: showing how each part is built" : "Developer mode is off";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={developer}
      aria-label="Developer mode"
      title={label}
      onClick={() => setMode(developer ? "experience" : "developer")}
      className={`grid h-10 w-10 sm:h-[3.5em] sm:w-[3.5em] cursor-pointer place-items-center rounded-full transition ease-in-out duration-500 ${
        developer ? "bg-gradient-to-r from-brand to-brand-end text-white" : "bg-white text-black hover:bg-black hover:text-white"
      } ${className}`}
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />
      </svg>
    </button>
  );
}
