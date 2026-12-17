"use client";

import { useEffect, useState } from "react";
import { useMode } from "@/components/providers/useMode";
import type { DevNoteEntry } from "@/content/types";

type NotesModule = typeof import("@/content/dev-notes");
let notesPromise: Promise<NotesModule> | null = null;
const loadNotes = () => (notesPromise ??= import("@/content/dev-notes"));

/**
 * A Developer Mode annotation. Renders nothing in Experience Mode; in
 * Developer Mode it loads the notes chunk and shows how this part is built.
 */
export default function DevNote({ id, className = "" }: { id: string; className?: string }) {
  const [mode] = useMode();
  const [notes, setNotes] = useState<NotesModule | null>(null);

  useEffect(() => {
    if (mode !== "developer" || notes) return;
    let live = true;
    loadNotes().then((m) => live && setNotes(m));
    return () => {
      live = false;
    };
  }, [mode, notes]);

  if (mode !== "developer" || !notes) return null;
  const note: DevNoteEntry | undefined = notes.devNotes.find((n) => n.id === id);
  if (!note) return null;

  return (
    <aside
      aria-label={`How it's built: ${note.title}`}
      className={`dev-note relative rounded-2xl border border-dashed border-brand/60 bg-card p-5 text-base text-foreground shadow-sm ${className}`}
    >
      <p className="flex flex-wrap items-center gap-2 text-xs uppercase">
        <span className="rounded-full bg-gradient-to-r from-brand to-brand-end px-2 py-0.5 font-bold text-white">Developer mode</span>
        <span className="text-muted-foreground">{note.technique}</span>
      </p>
      <p className="mt-3 font-bold">{note.title}</p>
      {note.body.map((p) => (
        <p key={p} className="mt-2 text-muted-foreground">
          {p}
        </p>
      ))}
      {note.budget && <p className="mt-3 text-sm">{note.budget}</p>}
      <ul className="mt-3 flex flex-wrap gap-2 text-sm">
        {note.files.map((f) => (
          <li key={f}>
            <a
              href={notes.devNoteUrl(f)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-surface px-3 py-1 font-mono text-xs hover:underline"
            >
              {f}
              <span className="sr-only"> on GitHub (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
