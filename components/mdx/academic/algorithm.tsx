import { mdxEmptyStateClass, mdxMutedTextClass } from "../surface";

type AlgorithmStep = {
  statement: string;
  indent?: number;
  comment?: string;
};

type AlgorithmProps = {
  id?: string;
  label?: string;
  title: string;
  input?: string;
  output?: string;
  caption?: string;
  steps: AlgorithmStep[];
  emphasizedSteps?: number[];
};

function clampIndent(indent: number | undefined) {
  if (typeof indent !== "number" || !Number.isFinite(indent)) {
    return 0;
  }

  return Math.max(0, Math.min(Math.floor(indent), 8));
}

export function Algorithm({
  id,
  label,
  title,
  input,
  output,
  caption,
  steps,
  emphasizedSteps,
}: AlgorithmProps) {
  const visibleSteps = steps.filter(step => step.statement.trim());
  const prefix = ["Algorithm", label].filter(Boolean).join(" ");
  const emphasizedStepSet = new Set(
    (Array.isArray(emphasizedSteps) ? emphasizedSteps : []).filter(
      step => Number.isInteger(step) && step > 0,
    ),
  );

  if (!visibleSteps.length) {
    return (
      <div className={mdxEmptyStateClass}>
        Add at least one algorithm step to render pseudocode.
      </div>
    );
  }

  return (
    <section
      id={id}
      data-reference-kind={id ? "algorithm" : undefined}
      className="my-10 scroll-mt-40 border-y border-[var(--rule)] py-6"
      aria-label={title}
    >
      <div>
        <p className="text-base leading-8 text-[var(--ink-strong)]">
          <span className="font-semibold">{prefix}.</span>{" "}
          <span className="italic">{title}.</span>
        </p>
        {caption ? <p className={`mt-3 ${mdxMutedTextClass}`}>{caption}</p> : null}
      </div>

      {input || output ? (
        <dl className="mt-5 grid gap-x-5 gap-y-2 border-y border-[var(--rule)] py-4 text-sm sm:grid-cols-[4.75rem_minmax(0,1fr)]">
          {input ? (
            <>
              <dt className="font-semibold text-[var(--ink-strong)]">Input</dt>
              <dd className="font-mono text-[var(--ink)]">{input}</dd>
            </>
          ) : null}
          {output ? (
            <>
              <dt className="font-semibold text-[var(--ink-strong)]">Output</dt>
              <dd className="font-mono text-[var(--ink)]">{output}</dd>
            </>
          ) : null}
        </dl>
      ) : null}

      <ol className="mt-5 border-l border-[var(--rule)] font-mono text-sm leading-7">
        {visibleSteps.map((step, index) => {
          const emphasized = emphasizedStepSet.has(index + 1);

          return (
            <li
              key={`${step.statement}-${index}`}
              className={`relative grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 py-1 ${
 emphasized
 ? "bg-[var(--surface)] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-[var(--ink-strong)]"
 : ""
 }`}
            >
              <span
                className={`select-none text-right tabular-nums ${
 emphasized
 ? "font-medium text-[var(--ink-strong)]"
 : "text-[var(--ink-subtle)]"
 }`}
              >
                {index + 1}
              </span>
              <div
                className="min-w-0 whitespace-pre-wrap text-[var(--ink-strong)]"
                style={{ paddingInlineStart: `${clampIndent(step.indent) * 1.25}rem` }}
              >
                <span>{step.statement}</span>
                {step.comment ? (
                  <span className="ml-3 text-[var(--ink-muted)]">
                    {"// "}
                    {step.comment}
                  </span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
