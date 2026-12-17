"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

/**
 * State that survives a reload, kept only in this browser's localStorage.
 * Returns [value, set, reset].
 */
export function usePersistentState<T>(key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void, () => void] {
  const storageKey = `devedem-demo:${key}`;
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setValue(JSON.parse(saved) as T);
    } catch {
      // Unreadable or unavailable storage: start fresh.
    }
  }, [storageKey]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          localStorage.setItem(storageKey, JSON.stringify(resolved));
        } catch {
          // Storage full or blocked: the demo still works for this visit.
        }
        return resolved;
      });
    },
    [storageKey],
  );

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    setValue(initial);
  }, [storageKey, initial]);

  return [value, set, reset];
}

/** Frame shared by every simulator: title, fictional-data label, reset. */
export function SimulatorFrame({
  title,
  description,
  onReset,
  children,
}: {
  title: string;
  description: string;
  onReset: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-4 sm:p-6 text-foreground">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-muted-foreground">Interactive demo</p>
          <p className="mt-1 text-xl font-bold">{title}</p>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#ffe27a] px-3 py-1 text-xs font-bold uppercase text-black">Fictional data</span>
          <button type="button" onClick={onReset} className="rounded-full bg-surface px-3 py-1 text-xs uppercase hover:bg-ghost">
            Reset demo
          </button>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export const btn =
  "rounded-full px-4 py-2 text-sm font-bold uppercase transition disabled:cursor-not-allowed disabled:opacity-40";
export const btnPrimary = `${btn} bg-inverse text-inverse-foreground enabled:hover:bg-brand enabled:hover:text-white`;
export const btnSecondary = `${btn} border border-border bg-transparent enabled:hover:bg-surface`;
