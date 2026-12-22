"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { MARK_PATHS, MARK_VIEWBOX } from "@/lib/brand/mark";

type Item = {
  id: string;
  name: string;
  note: string;
  link?: { label: string; href: string };
  /** Width on the desk, as a share of the row. */
  grow: number;
  drawing: ReactNode;
};

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const ITEMS: Item[] = [
  {
    id: "laptop",
    name: "Laptop",
    note: "Where most days begin: the systems businesses run on, the products people carry with them and the occasional website.",
    link: { label: "See the work", href: "/projects" },
    grow: 3,
    drawing: (
      <svg viewBox="0 0 160 100" className="h-full w-full">
        <rect x="22" y="8" width="116" height="74" rx="5" {...stroke} />
        <path d="M8 90h144l-8 -8H16z" {...stroke} />
        <path d="M34 24h40M34 34h62M44 44h48M44 54h30M34 64h20" {...stroke} className="text-brand" />
      </svg>
    ),
  },
  {
    id: "notebook",
    name: "Notebook",
    note: "The questions I keep coming back to: how people make decisions with software, what a space can teach, and who stays in control.",
    link: { label: "Read the questions", href: "#exploring" },
    grow: 1.4,
    drawing: (
      <svg viewBox="0 0 70 100" className="h-full w-full">
        <rect x="10" y="10" width="50" height="80" rx="3" {...stroke} />
        <path d="M18 10v80" {...stroke} />
        <path d="M26 30h26M26 42h20M26 54h24" {...stroke} className="text-brand" />
      </svg>
    ),
  },
  {
    id: "keyboard",
    name: "Musical keyboard",
    note: "Away from the keyboard, I'm often behind another one. The piano and drums taught me about timing, and about leaving a little space.",
    link: { label: "Play a few notes", href: "/#nuanced-experience" },
    grow: 3,
    drawing: (
      <svg viewBox="0 0 170 100" className="h-full w-full">
        <rect x="6" y="46" width="158" height="44" rx="4" {...stroke} />
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M${20 + i * 13} 62v28`} {...stroke} />
        ))}
        {[0, 1, 3, 4, 5, 7, 8].map((i) => (
          <rect key={i} x={29 + i * 13} y="62" width="8" height="16" rx="1" className="fill-current text-brand" />
        ))}
        <circle cx="22" cy="54" r="2" className="fill-current" />
      </svg>
    ),
  },
  {
    id: "headphones",
    name: "Headphones",
    note: "There is music on this site, but it never starts by itself. Switch it on from the header if you'd like some company while you read.",
    grow: 1.4,
    drawing: (
      <svg viewBox="0 0 80 100" className="h-full w-full">
        <path d="M14 66V50a26 26 0 0 1 52 0v16" {...stroke} />
        <rect x="8" y="62" width="14" height="26" rx="5" {...stroke} className="text-brand" />
        <rect x="58" y="62" width="14" height="26" rx="5" {...stroke} className="text-brand" />
      </svg>
    ),
  },
  {
    id: "model",
    name: "Spatial model",
    note: "A development you can walk around before visiting it. GTD is where I explore what a space explains that a photograph cannot.",
    link: { label: "Explore GTD", href: "/work/gtd" },
    grow: 1.6,
    drawing: (
      <svg viewBox="0 0 90 100" className="h-full w-full">
        <path d="M45 18 78 36v38L45 92 12 74V36z" {...stroke} />
        <path d="M12 36l33 18 33-18M45 54v38" {...stroke} />
        <path d="M28 45v20M62 45v20M45 18v-8" {...stroke} strokeDasharray="3 4" className="text-brand" />
      </svg>
    ),
  },
  {
    id: "devedem",
    name: "Devedem mark",
    note: "The dot inside the D is the same dot that ends the headings on this site. Devedem is the name most people online know me by.",
    grow: 1.2,
    drawing: (
      <svg viewBox={`-200 -200 ${MARK_VIEWBOX.width + 400} ${MARK_VIEWBOX.height + 400}`} className="h-full w-full">
        <path d={MARK_PATHS[0]} className="fill-current" />
        <path d={MARK_PATHS[1]} className="fill-current text-brand" />
      </svg>
    ),
  },
];

/**
 * David's desk, as a row of objects. Each one is a button: choosing it
 * says what it stands for and, where there is one, links to the work.
 * The same content is reachable by keyboard and screen reader in order.
 */
export default function Workspace() {
  const [active, setActive] = useState(ITEMS[0].id);
  const item = ITEMS.find((i) => i.id === active) ?? ITEMS[0];

  return (
    <div>
      <div role="group" aria-label="Objects on my desk" className="grid grid-cols-3 items-end gap-x-4 gap-y-6 border-b border-foreground/30 pb-1 sm:flex sm:gap-5">
        {ITEMS.map((i) => {
          const on = i.id === active;
          return (
            <button
              key={i.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(i.id)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i.id)}
              style={{ flexGrow: i.grow, flexBasis: 0 }}
              className={`group flex h-24 min-w-0 flex-col justify-end transition-[color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-32 lg:h-40 ${
                on ? "-translate-y-2 text-foreground" : "text-muted-foreground hover:-translate-y-1 hover:text-foreground"
              }`}
            >
              <span className="sr-only">{i.name}</span>
              <span aria-hidden="true" className="block h-full w-full">
                {i.drawing}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-6 min-h-[9rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            <p className="text-sm text-brand">{item.name}</p>
            <p className="mt-2 max-w-[52ch] text-lg">{item.note}</p>
            {item.link && (
              <Link href={item.link.href} className="group mt-3 inline-flex items-center gap-2 border-b border-foreground/30 pb-0.5 transition-colors hover:border-brand hover:text-brand">
                {item.link.label}
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
