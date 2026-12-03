import { Children } from "react";
import type { ReactNode } from "react";
import { mdxMutedTextClass } from "../surface";

type TimelineProps = {
  children: ReactNode;
};

type TimelineItemProps = {
  title: string;
  date: string;
  children: ReactNode;
};

export function Timeline({ children }: TimelineProps) {
  const items = Children.toArray(children);
  return (
    <ol className="my-8 space-y-8 pl-[1.8125rem]">
      {items.map((child, index) => (
        <li key={index} className="relative">
          {index < items.length - 1 ? (
            <span
              aria-hidden="true"
              className="absolute left-[-1.78125rem] top-2 bottom-[-2.5rem] w-px -translate-x-1/2 bg-[var(--surface)]"
            />
          ) : null}
          <span
            aria-hidden="true"
            className="absolute -left-[2.15625rem] top-0.5 z-10 h-3 w-3 rounded-full border-2 border-[var(--paper)] bg-[var(--ink-strong)]"
          />
          {child}
        </li>
      ))}
    </ol>
  );
}

export function TimelineItem({ title, date, children }: TimelineItemProps) {
  return (
    <article>
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
        {date}
      </p>
      <p className="mt-1 font-semibold text-[var(--ink-strong)]">{title}</p>
      <div className={`mt-2 ${mdxMutedTextClass}`}>{children}</div>
    </article>
  );
}
