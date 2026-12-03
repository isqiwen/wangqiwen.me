import type { ReactNode } from "react";

export function OL({ children }: { children?: ReactNode }) {
  return (
    <ol className="my-5 list-decimal list-outside space-y-2 pl-7 marker:font-mono marker:text-sm marker:tabular-nums marker:text-[var(--ink-muted)]">
      {children}
    </ol>
  );
}
