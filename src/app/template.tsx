"use client";

import { useEffect, type ReactNode } from "react";

/** Set after the first page has mounted: only later navigations play the arrival. */
let navigated = false;

/**
 * Remounts on every navigation. The first page a visitor opens appears as
 * it was rendered; each page they move to afterwards settles in under a
 * brand line (see .page-enter in globals.css).
 */
export default function Template({ children }: { children: ReactNode }) {
  const arriving = navigated;
  useEffect(() => {
    navigated = true;
  }, []);
  return (
    <>
      {arriving && <span aria-hidden="true" className="page-line" />}
      <div className={arriving ? "page-enter" : undefined}>{children}</div>
    </>
  );
}
