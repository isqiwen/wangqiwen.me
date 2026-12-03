import type { ReactNode } from "react";

type CaptionProps = {
  children: ReactNode;
  className?: string;
};

export function Caption({ children, className = "" }: CaptionProps) {
  return (
    <span
      className={`my-2 block w-full text-center text-xs leading-normal text-[var(--ink-muted)] [text-wrap:balance] ${className}`}
    >
      <span className="[&>a]:post-link">{children}</span>
    </span>
  );
}
