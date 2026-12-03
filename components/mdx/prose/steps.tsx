import type { ReactNode } from "react";
import { Children } from "react";

export function Steps({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const items = Children.toArray(children);

  return (
    <div className="my-8 border-y border-[var(--rule)] py-6">
      {title && <p className="font-semibold text-[var(--ink-strong)]">{title}</p>}
      <ol className="mt-5 space-y-6 pl-[1.8125rem]">
        {items.map((child, index) => (
          <li key={index} className="relative">
            {index < items.length - 1 ? (
              <span
                aria-hidden="true"
                className="absolute left-[-1.78125rem] top-2.5 bottom-[-2.125rem] w-px -translate-x-1/2 bg-[var(--surface)]"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="absolute -left-[2.28125rem] top-0.5 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--paper)] bg-[var(--ink-strong)] font-mono text-[8px] font-semibold text-[var(--paper)]"
            >
              {index + 1}
            </span>
            <div className="text-sm text-[var(--ink)]">{child}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-semibold text-[var(--ink-strong)]">{title}</p>
      <div className="mt-2 text-base leading-7 text-[var(--ink-muted)]">{children}</div>
    </div>
  );
}
