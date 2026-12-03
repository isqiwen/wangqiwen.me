import type { ReactNode } from "react";
import { renderMathMarkup } from "./math";
import { mdxMutedTextClass } from "../surface";

type EquationEntry = {
  id: string;
  tex: string;
  title?: string;
  note?: ReactNode;
};

type EquationGroupProps = {
  title?: string;
  caption?: string;
  equations: EquationEntry[];
  startAt?: number;
  numbering?: "global" | "group";
};

export function EquationGroup({
  title = "Equation group",
  caption,
  equations,
  startAt = 1,
  numbering = "global",
}: EquationGroupProps) {
  return (
    <section className="my-10 border-y border-[var(--rule)] py-6">
      <div>
        <p className="text-base font-semibold text-[var(--ink-strong)]">{title}</p>
        {caption ? <p className={`mt-2 ${mdxMutedTextClass}`}>{caption}</p> : null}
      </div>

      <div className="mt-4">
        {equations.map((equation, index) => {
          const number = startAt + index;
          const label = numbering === "group" ? `(${number})` : "";

          return (
            <article
              key={equation.id}
              id={equation.id}
              data-equation-id={equation.id}
              data-equation-numbering={numbering === "group" ? "manual" : "global"}
              data-equation-label={label || undefined}
              data-equation-number={numbering === "group" ? String(number) : undefined}
              className={`relative scroll-mt-40 py-5 pr-12 ${
 index > 0 ? "border-t border-[var(--rule)]" : ""
 }`}
            >
              {equation.title ? (
                <p className="text-sm font-medium italic text-[var(--ink)]">
                  {equation.title}
                </p>
              ) : null}
              <div
                className="mdx-math-block mt-3 text-[var(--ink-strong)]"
                dangerouslySetInnerHTML={{ __html: renderMathMarkup(equation.tex, true) }}
              />
              {equation.note ? (
                <div className={`mt-3 ${mdxMutedTextClass}`}>{equation.note}</div>
              ) : null}

              <span
                data-equation-label-slot
                className="absolute right-0 top-1/2 -translate-y-1/2 font-mono text-sm tabular-nums text-[var(--ink-muted)]"
              >
                {label}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
