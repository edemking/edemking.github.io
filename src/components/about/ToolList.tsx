import type { CSSProperties } from "react";
import { PanelsTopLeft } from "lucide-react";
import { toolLogos } from "@/components/about/toolLogos";
import type { AboutContent } from "@/content/types";

/** A tool's own mark. The name beside it says the same thing, so it is hidden from screen readers. */
function Logo({ name }: { name: string }) {
  const logo = toolLogos[name];
  // Not everything here is a product with a logo, e.g. custom CMS work.
  if (!logo) return <PanelsTopLeft aria-hidden="true" strokeWidth={1.5} className="h-6 w-6 shrink-0 lg:h-7 lg:w-7" />;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      style={{ "--logo": logo.colour ?? "currentColor" } as CSSProperties}
      // Bright marks are deepened a little on the light theme, where they would wash out.
      className={`h-6 w-6 shrink-0 lg:h-7 lg:w-7 ${logo.colour ? "text-[color-mix(in_oklab,var(--logo),black_18%)] dark:text-(--logo)" : ""}`}
    >
      <path d={logo.path} />
    </svg>
  );
}

/** The tools, grouped by the kind of work. No ratings or percentages. */
export default function ToolList({ groups }: { groups: AboutContent["tools"] }) {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <div key={g.group} className="border-t border-foreground/20 pt-5">
          <h3 className="text-sm text-muted-foreground">{g.group}</h3>
          <ul className="mt-5 space-y-3.5 text-xl lg:text-2xl">
            {g.items.map((name) => (
              <li key={name} className="flex items-center gap-4">
                <Logo name={name} />
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
