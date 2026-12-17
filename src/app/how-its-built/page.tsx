import JsonLd from "@/components/seo/JsonLd";
import { devNotes, devNoteUrl } from "@/content/dev-notes";
import { recklessThin } from "@/lib/fonts";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How this site is built",
  description:
    "Developer notes for devedem.com: server components with small islands, a 3D logo extruded in the browser, scroll motion loaded late, accessible motion, and case studies in MDX.",
  path: "/how-its-built",
});

/**
 * Every Developer Mode note as plain, server-rendered text, so the notes
 * can be read (and indexed) without turning the mode on.
 */
export default function HowItsBuiltPage() {
  return (
    <div className="px-4 lg:px-20 pt-36 pb-24">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "How this site is built", path: "/how-its-built" },
          ]),
        ]}
      />
      <p className="uppercase text-sm text-muted-foreground">Developer mode, all in one place</p>
      <h1 className={`${recklessThin.className} text-4xl sm:text-5xl lg:text-7xl mt-3`}>How this site is built</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Turn on Developer mode with the <span aria-hidden="true">&lt;/&gt;</span> button in the header to see these notes
        next to the parts they describe. Each one links to the code on GitHub.
      </p>
      <div className="mt-14 grid gap-6 lg:grid-cols-2">
        {devNotes.map((note) => (
          <section key={note.id} aria-labelledby={`note-${note.id}`} className="my-card bg-surface-soft p-6">
            <p className="text-xs uppercase text-muted-foreground">{note.technique}</p>
            <h2 id={`note-${note.id}`} className="mt-2 text-2xl">
              {note.title}
            </h2>
            {note.body.map((p) => (
              <p key={p} className="mt-3 text-muted-foreground">
                {p}
              </p>
            ))}
            {note.budget && <p className="mt-3 text-sm">{note.budget}</p>}
            <ul className="mt-4 flex flex-wrap gap-2">
              {note.files.map((f) => (
                <li key={f}>
                  <a
                    href={devNoteUrl(f)}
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
          </section>
        ))}
      </div>
    </div>
  );
}
