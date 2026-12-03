import {
  mdxMutedTextClass,
} from "../surface";

type TaskSpecCardProps = {
  title: string;
  domain?: string;
  environment: string;
  goal: string;
  observations: string[];
  actions: string[];
  rewards?: string[];
  successCriteria?: string[];
  notes?: string;
};

export function TaskSpecCard({
  title,
  domain,
  environment,
  goal,
  observations,
  actions,
  rewards = [],
  successCriteria = [],
  notes,
}: TaskSpecCardProps) {
  return (
    <section className="my-10 border-y border-[var(--rule)] py-5">
      <p className="font-semibold text-[var(--ink-strong)]">{title}</p>
      <p className={`mt-2 ${mdxMutedTextClass}`}>
        {environment}
        {domain ? ` · ${domain}` : ""}
      </p>

      <div className="mt-5 border-l-2 border-[var(--rule)] pl-4">
        <p className="text-sm font-semibold text-[var(--ink-strong)]">Goal</p>
        <p className={`mt-2 ${mdxMutedTextClass}`}>{goal}</p>
      </div>

      <div className="mt-5 grid divide-y divide-[var(--rule)] border-y border-[var(--rule)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <SpecList title="Observations" items={observations} />
        <SpecList title="Actions" items={actions} />
        {rewards.length ? <SpecList title="Rewards" items={rewards} /> : null}
        {successCriteria.length ? (
          <SpecList title="Success criteria" items={successCriteria} />
        ) : null}
      </div>

      {notes ? <p className={`mt-5 ${mdxMutedTextClass}`}>{notes}</p> : null}
    </section>
  );
}

function SpecList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="px-4 py-4 first:pl-0 last:pb-0 lg:first:pb-4 lg:last:pr-0 lg:last:pb-4">
      <p className="text-sm font-semibold text-[var(--ink-strong)]">{title}</p>
      <ul className="mt-3 space-y-2 text-sm text-[var(--ink)]">
        {items.map(item => (
          <li key={`${title}-${item}`} className="leading-7">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
