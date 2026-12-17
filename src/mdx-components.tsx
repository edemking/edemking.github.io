import type { MDXComponents } from "mdx/types";
import { recklessThin } from "@/lib/fonts";

/**
 * Typography for case studies written in MDX. Pages can add more
 * components (the simulator, callouts) when they render a study.
 */
const components: MDXComponents = {
  h2: (props) => <h2 className={`${recklessThin.className} mt-16 text-3xl lg:text-5xl`} {...props} />,
  h3: (props) => <h3 className="mt-10 text-xl font-bold" {...props} />,
  p: (props) => <p className="mt-5 text-lg leading-relaxed text-muted-foreground" {...props} />,
  ul: (props) => <ul className="mt-5 list-disc space-y-2 pl-6 text-lg text-muted-foreground marker:text-brand" {...props} />,
  ol: (props) => <ol className="mt-5 list-decimal space-y-2 pl-6 text-lg text-muted-foreground marker:text-brand" {...props} />,
  strong: (props) => <strong className="font-bold text-foreground" {...props} />,
  blockquote: (props) => <blockquote className="mt-8 border-l-2 border-brand pl-6 text-2xl text-foreground" {...props} />,
  a: (props) => <a className="text-foreground underline underline-offset-4 hover:text-brand" {...props} />,
  code: (props) => <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.9em]" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
