/**
 * One sound at a time. Anything on the site that makes sound (the piano,
 * the Spotify players) announces itself here first, and
 * the others step aside, so two sources never play over each other.
 */
export type AudioSource = "piano" | "spotify";

const EVENT = "devedem:audio-claim";

export function claimAudio(source: AudioSource) {
  window.dispatchEvent(new CustomEvent<AudioSource>(EVENT, { detail: source }));
}

/** Calls `onYield` whenever a different source starts. Returns a cleanup. */
export function onAudioClaim(self: AudioSource, onYield: () => void) {
  const handler = (e: Event) => {
    if ((e as CustomEvent<AudioSource>).detail !== self) onYield();
  };
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
