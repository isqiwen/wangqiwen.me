import type { ReactNode } from "react";

type ProofBlockProps = {
  title?: string;
  strategy?: string;
  children: ReactNode;
  conclusion?: ReactNode;
};

export function ProofBlock({
  title = "Proof sketch",
  strategy,
  children,
  conclusion,
}: ProofBlockProps) {
  return (
    <section className="my-8 pl-5 scroll-mt-40 sm:pl-6">
      <p className="text-base leading-8 text-[var(--ink-strong)]">
        <span className="font-semibold">
          Proof
          {title && title !== "Proof sketch" ? (
            <span className="font-normal italic"> ({title})</span>
          ) : null}
          .
        </span>
        {strategy ? <span className="text-[var(--ink-muted)]"> ({strategy})</span> : null}
      </p>

      <div className="mt-3 text-base leading-8 text-[var(--ink)]">
        {children}
      </div>

      {conclusion ? (
        <p className="mt-3 text-base leading-8 text-[var(--ink)]">
          <span className="font-semibold">Therefore.</span>{" "}
          {conclusion} <span aria-label="end of proof">∎</span>
        </p>
      ) : (
        <span
          className="mt-3 block text-right text-[var(--ink)]"
          aria-label="end of proof"
        >
          ∎
        </span>
      )}
    </section>
  );
}
