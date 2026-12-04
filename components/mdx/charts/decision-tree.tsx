import { mdxMutedTextClass } from "../surface";

type DecisionBranch = {
  label: string;
  outcome: string;
  detail?: string;
  tone?: "default" | "accent" | "muted" | "success" | "caution";
};

type DecisionTreeProps = {
  title?: string;
  caption?: string;
  question: string;
  branches: DecisionBranch[];
};

const tones: Record<NonNullable<DecisionBranch["tone"]>, string> = {
  default: "border-[var(--ink-muted)]",
  accent: "border-[var(--ink-strong)]",
  muted: "border-[var(--rule)]",
  success: "border-[var(--chart-up)]",
  caution: "border-[var(--chart-4)]",
};

export function DecisionTree({
  title,
  caption,
  question,
  branches,
}: DecisionTreeProps) {
  const usableBranches = branches.filter(branch => branch.label.trim() && branch.outcome.trim());

  return (
    <figure className="my-10">
      {title ? (
        <p className="font-semibold text-[var(--ink-strong)]">{title}</p>
      ) : null}
      <div className="mt-5 border-y border-[var(--rule)] py-6">
        <div className="mx-auto max-w-3xl">
          <div className="border-l-[3px] border-[var(--ink-strong)] pl-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-strong)]">
              Decision
            </p>
            <p className="mt-2 text-lg font-semibold leading-7 text-[var(--ink-strong)]">
              {question}
            </p>
          </div>
          <ol className="mt-8 grid gap-6 md:grid-cols-2">
            {usableBranches.map((branch, index) => (
              <li
                key={`${branch.label}-${index}`}
                className={`border-t-2 pt-4 ${tones[branch.tone ?? "default"]}`}
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  If {branch.label}
                </p>
                <p className="mt-2 text-base font-semibold leading-6 text-[var(--ink-strong)]">
                  {branch.outcome}
                </p>
                {branch.detail ? (
                  <p className={`mt-2 text-sm ${mdxMutedTextClass}`}>{branch.detail}</p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {caption ? (
        <figcaption className={`mt-4 ${mdxMutedTextClass}`}>{caption}</figcaption>
      ) : null}
    </figure>
  );
}
