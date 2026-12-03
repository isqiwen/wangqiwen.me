import {
  mdxMutedTextClass,
} from "../surface";

type ExperimentSetting = {
  label: string;
  value: string;
};

type ExperimentSetupProps = {
  title?: string;
  dataset?: string;
  split?: string;
  metrics?: string[];
  compute?: string;
  notes?: string;
  settings?: ExperimentSetting[];
};

export function ExperimentSetup({
  title = "Experiment setup",
  dataset,
  split,
  metrics = [],
  compute,
  notes,
  settings = [],
}: ExperimentSetupProps) {
  return (
    <section className="my-10 border-y border-[var(--rule)] py-5 font-sans">
      <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-strong)]">
        {title}
      </p>

      <dl className="mt-4 grid divide-y divide-[var(--rule)] border-y border-[var(--rule)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <SetupItem title="Dataset" body={dataset} />
        <SetupItem title="Split" body={split} />
        <SetupItem title="Compute" body={compute} />
        <SetupItem title="Metrics" body={metrics.length ? metrics.join(", ") : undefined} />
      </dl>

      {settings.length ? (
        <dl className="mt-4 grid divide-y divide-[var(--rule)] md:grid-cols-2 md:divide-x md:divide-y-0">
          {settings.map(setting => (
            <div
              key={`${setting.label}-${setting.value}`}
              className="px-4 py-3 first:pl-0 last:pb-0 md:first:pb-3 md:last:pr-0 md:last:pb-3"
            >
              <dt className="text-sm font-medium text-[var(--ink-strong)]">{setting.label}</dt>
              <dd className={`mt-1 ${mdxMutedTextClass}`}>{setting.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {notes ? <p className={`mt-4 ${mdxMutedTextClass}`}>{notes}</p> : null}
    </section>
  );
}

function SetupItem({ title, body }: { title: string; body?: string }) {
  if (!body) {
    return null;
  }

  return (
    <div className="px-4 py-4 first:pl-0 last:pb-0 lg:first:pb-4 lg:last:pr-0 lg:last:pb-4">
      <dt className="text-sm font-medium text-[var(--ink-strong)]">{title}</dt>
      <dd className={`mt-1 ${mdxMutedTextClass}`}>{body}</dd>
    </div>
  );
}
