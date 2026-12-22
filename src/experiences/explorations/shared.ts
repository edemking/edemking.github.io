const base = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm transition active:scale-95 disabled:cursor-default disabled:opacity-40";

/** Button styles shared by the three explorations. */
export const pill = `${base} border border-border bg-card enabled:hover:bg-ghost`;
export const pillPrimary = `${base} bg-inverse text-inverse-foreground enabled:hover:bg-brand enabled:hover:text-white`;
