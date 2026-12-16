"use client";

import { useState } from "react";

/**
 * Spotify players load only when the visitor asks for them, so the
 * homepage makes no third-party requests on its own.
 */
export default function PlaylistCard({ tracks }: { tracks: string[] }) {
  const [loaded, setLoaded] = useState(false);

  if (!loaded) {
    return (
      <button
        type="button"
        onClick={() => setLoaded(true)}
        className="my-card flex w-full items-center gap-3 rounded-2xl bg-surface px-4 py-4 text-left text-base transition hover:bg-ghost"
      >
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 text-[#1DB954]">
          <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm5.5 17.3a.75.75 0 0 1-1 .25c-2.8-1.7-6.4-2.1-10.6-1.2a.75.75 0 1 1-.3-1.5c4.6-1 8.5-.6 11.7 1.4.4.2.5.7.2 1.05Zm1.5-3.3a.94.94 0 0 1-1.3.3c-3.2-2-8.1-2.6-11.9-1.4a.94.94 0 1 1-.55-1.8c4.3-1.3 9.7-.7 13.4 1.6.45.27.6.85.35 1.3Zm.1-3.4C15.3 8.3 8.9 8.1 5.2 9.2a1.1 1.1 0 1 1-.65-2.15c4.3-1.3 11.3-1 15.7 1.6a1.1 1.1 0 0 1-1.15 1.95Z" />
        </svg>
        <span>
          Load {tracks.length} tracks from Spotify
          <span className="block text-sm text-muted-foreground">Loads Spotify&apos;s player and its cookies</span>
        </span>
      </button>
    );
  }

  return (
    <div>
      {tracks.map((track, i) => (
        <iframe
          key={track}
          title={`Spotify track ${i + 1} from David's playlist`}
          style={{ borderRadius: "12px", marginBottom: "8px" }}
          src={`https://open.spotify.com/embed/track/${track}?utm_source=generator`}
          width="100%"
          height="80"
          allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
      ))}
    </div>
  );
}
