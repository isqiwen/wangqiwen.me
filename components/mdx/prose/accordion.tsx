import type { ReactNode } from "react";
import { mdxInsetClass, mdxMutedTextClass, mdxPanelClass } from "../surface";

type AccordionItemProps = {
  title: string;
  children: ReactNode;
  open?: boolean;
};

type AccordionProps = {
  children: ReactNode;
};

export function Accordion({ children }: AccordionProps) {
  return (
    <div className={`${mdxPanelClass} divide-y divide-[var(--rule)] p-0`}>
      {children}
    </div>
  );
}

export function AccordionItem({ title, children, open = false }: AccordionItemProps) {
  return (
    <details className="group px-4 py-3" {...(open ? { open: true } : {})}>
      <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-[var(--ink-strong)]">
        <span>{title}</span>
        <span className="text-xs text-[var(--ink-muted)] transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className={`${mdxInsetClass} mt-3 p-4 ${mdxMutedTextClass}`}>{children}</div>
    </details>
  );
}
