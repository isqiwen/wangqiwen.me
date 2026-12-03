import type { ReactNode } from "react";

export function Blockquote({ children }: { children: ReactNode }) {
  return (
    <blockquote className="my-7 border-l-2 border-[var(--rule)] pl-5 font-serif text-[17px] italic leading-[1.7] text-[var(--ink-muted)]">
      {children}
    </blockquote>
  );
}
