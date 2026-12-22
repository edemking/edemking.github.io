"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { AboutContent } from "@/content/types";

/**
 * The tools, grouped by the kind of work. A tool that appears in a
 * published product is a button: selecting it shows where it was used.
 * The rest are plain text. No ratings or percentages.
 */
export default function ToolExplorer({ groups }: { groups: AboutContent["tools"] }) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <div key={g.group} className="border-t border-foreground/20 pt-5">
          <h3 className="text-sm text-muted-foreground">{g.group}</h3>
          <ul className="mt-4 space-y-2 text-xl lg:text-2xl">
            {g.items.map((t) => {
              const on = selected === t.name;
              if (!t.project) return <li key={t.name}>{t.name}</li>;
              return (
                <li key={t.name}>
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setSelected(on ? null : t.name)}
                    className={`group inline-flex items-center gap-2 text-left transition-colors ${on ? "text-brand" : "hover:text-brand"}`}
                  >
                    {t.name}
                    <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full bg-brand transition-transform ${on ? "scale-150" : ""}`} />
                  </button>
                  {on && (
                    <p className="mt-1 text-base text-muted-foreground">
                      Used in{" "}
                      <Link href={t.project.href} className="group/link inline-flex items-center gap-1 border-b border-foreground/30 text-foreground hover:border-brand hover:text-brand">
                        {t.project.label}
                        <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
                      </Link>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
