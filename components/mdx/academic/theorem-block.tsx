import type { ReactNode } from "react";
import { mdxMutedTextClass } from "../surface";

type TheoremBlockProps = {
  id?: string;
  kind?:
    | "theorem"
    | "lemma"
    | "proposition"
    | "corollary"
    | "assumption"
    | "note";
  label?: string;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function TheoremBlock({
  id,
  kind = "theorem",
  label,
  title,
  children,
  footer,
}: TheoremBlockProps) {
  const kindLabel = kind.charAt(0).toUpperCase() + kind.slice(1);
  const prefix = [kindLabel, label].filter(Boolean).join(" ");

  return (
    <section
      id={id}
      data-reference-kind={id ? kind : undefined}
      className="my-10 scroll-mt-40 border-y border-[var(--rule)] py-5"
    >
      <p className="text-base leading-8 text-[var(--ink-strong)]">
        <span className="font-semibold text-[var(--accent)]">{prefix}.</span>{" "}
        {title ? <span className="italic">{title}.</span> : null}
      </p>

      <div className="mt-3 text-base leading-8 text-[var(--ink)]">
        {children}
      </div>

      {footer ? <div className={`mt-3 ${mdxMutedTextClass}`}>{footer}</div> : null}
    </section>
  );
}
