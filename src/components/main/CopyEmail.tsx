"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies the email address, for visitors whose browser has no mail app behind the link, and says so. */
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // The address is still there to select, and its link still works.
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="relative -my-3 inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 px-2 text-muted-foreground transition-[color,transform] hover:text-brand active:scale-90"
    >
      {copied ? <Check key="done" aria-hidden="true" className="h-4 w-4 animate-in zoom-in-50 text-brand" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
      <span className="sr-only">Copy email address</span>
      <span aria-live="polite" className="text-foreground">
        {copied && "Copied. Talk soon."}
      </span>
    </button>
  );
}
