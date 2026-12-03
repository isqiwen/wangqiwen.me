"use client";

import { useEffect, useState } from "react";

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Clipboard API may be unavailable in insecure or restricted contexts.
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? "Code copied" : "Copy code"}
      className={`absolute right-2.5 top-2.5 z-10 rounded-md border px-2 py-1 font-mono text-[11px] opacity-80 transition-[opacity,background-color,border-color,color] focus:opacity-100 sm:opacity-0 sm:group-hover/snippet:opacity-100 ${
        copied
          ? "border-[var(--ink-muted)] bg-[var(--paper)] text-[var(--ink-strong)] opacity-100 sm:opacity-100"
          : "border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-muted)] hover:border-[var(--ink-muted)] hover:text-[var(--ink-strong)]"
      }`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
