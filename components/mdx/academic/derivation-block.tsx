import { renderMathMarkup } from "./math";
import { mdxMutedTextClass } from "../surface";

type DerivationStep = {
  label?: string;
  title?: string;
  equation?: string;
  note?: string;
};

type DerivationBlockProps = {
  title?: string;
  caption?: string;
  steps: DerivationStep[];
};

export function DerivationBlock({
  title = "Derivation",
  caption,
  steps,
}: DerivationBlockProps) {
  return (
    <section className="my-10 border-y border-[var(--rule)] py-6">
      <div>
        <p className="text-base font-semibold text-[var(--ink-strong)]">{title}</p>
        {caption ? <p className={`mt-2 ${mdxMutedTextClass}`}>{caption}</p> : null}
      </div>

      <ol className="mt-5">
        {steps.map((step, index) => (
          <li
            key={`${step.label ?? step.title ?? "step"}-${index}`}
            className={`relative py-5 pl-6 sm:pl-7 ${
 index > 0 ? "border-t border-[var(--rule)]" : ""
 }`}
          >
            {index < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className="absolute left-0 top-[1.875rem] bottom-[-1.875rem] w-px -translate-x-1/2 bg-[var(--rule)]"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="absolute left-0 top-6 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--paper)] bg-[var(--ink-strong)]"
            />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                {step.label || String(index + 1).padStart(2, "0")}
              </span>
              {step.title ? (
                <p className="text-sm font-semibold text-[var(--ink-strong)]">
                  {step.title}
                </p>
              ) : null}
            </div>

            {step.equation ? (
              <div
                className="mdx-math-block mt-3 text-[var(--ink-strong)]"
                dangerouslySetInnerHTML={{ __html: renderMathMarkup(step.equation, true) }}
              />
            ) : null}

            {step.note ? <p className={`mt-3 ${mdxMutedTextClass}`}>{step.note}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
