/**
 * The Devedem dot: the round mark inside the logo's D, used as the full
 * stop at the end of page titles and the homepage chapters. It keeps a real "." for screen
 * readers, search engines and copy-paste. DotEffects drops it in with a
 * small bounce when it scrolls into view.
 */
export function Dot({ className = "" }: { className?: string }) {
  return (
    <span className={`dd-dot ${className}`}>
      <span className="sr-only">.</span>
    </span>
  );
}

/**
 * A heading's text with its closing full stop drawn as the Devedem dot.
 * Questions and exclamations keep their own mark, since the dot would change their meaning.
 */
export function Dotted({ text }: { text: string }) {
  if (/[!?]$/.test(text)) return <>{text}</>;
  const words = text.replace(/\.$/, "");
  const cut = words.lastIndexOf(" ") + 1;
  // The last word and the dot never part across a line break.
  return (
    <>
      {words.slice(0, cut)}
      <span className="whitespace-nowrap">
        {words.slice(cut)}
        <Dot />
      </span>
    </>
  );
}
