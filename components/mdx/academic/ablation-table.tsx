import {
  mdxBreakoutClass,
  mdxDataTableFrameClass,
  mdxDataTableHeadClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

type AblationMetric = {
  key: string;
  label: string;
  direction?: "higher" | "lower";
};

type AblationRow = {
  label: string;
  values: Record<string, string | number>;
  note?: string;
};

type AblationTableProps = {
  title?: string;
  caption?: string;
  variantLabel?: string;
  metrics: AblationMetric[];
  rows: AblationRow[];
  wide?: boolean;
};

export function AblationTable({
  title,
  caption,
  variantLabel = "Variant",
  metrics,
  rows,
  wide = true,
}: AblationTableProps) {
  const bestValues = metrics.reduce<Record<string, number | null>>((accumulator, metric) => {
    const numericValues = rows
      .map(row => row.values[metric.key])
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value));

    if (!numericValues.length) {
      accumulator[metric.key] = null;
      return accumulator;
    }

    accumulator[metric.key] =
      metric.direction === "lower"
        ? Math.min(...numericValues)
        : Math.max(...numericValues);

    return accumulator;
  }, {});

  return (
    <figure className={`my-10 font-sans ${wide ? mdxBreakoutClass : ""}`.trim()}>
      {title ? (
        <div className={`mb-4 ${mdxProseColumnClass}`}>
          <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-strong)]">
            {title}
          </p>
        </div>
      ) : null}

      <div className={mdxDataTableFrameClass}>
        <table className="w-full border-collapse text-sm">
          <thead className={mdxDataTableHeadClass}>
            <tr>
              <th scope="col" className="whitespace-nowrap py-3 pr-4 text-left font-medium text-[var(--ink-strong)]">
                {variantLabel}
              </th>
              {metrics.map(metric => (
                <th
                  key={metric.key}
                  scope="col"
                  className="whitespace-nowrap px-3 py-3 text-left font-medium text-[var(--ink-strong)] last:pr-0"
                >
                  {formatMetricHeading(metric.label, metric.direction)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.label} className="border-t border-[var(--rule)]">
                <th scope="row" className="py-3 pr-4 text-left font-normal text-[var(--ink)]">
                  <div className="font-medium text-[var(--ink-strong)]">{row.label}</div>
                  {row.note ? (
                    <div className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
                      {row.note}
                    </div>
                  ) : null}
                </th>
                {metrics.map(metric => {
                  const value = row.values[metric.key];
                  const isBest =
                    typeof value === "number" &&
                    bestValues[metric.key] !== null &&
                    value === bestValues[metric.key];

                  return (
                    <td key={metric.key} className="whitespace-nowrap px-3 py-3 text-[var(--ink)] last:pr-0">
                      <span className={`font-mono text-[13px] tabular-nums ${isBest ? "font-semibold text-[var(--ink-strong)]" : ""}`}>
                        {String(value ?? "-")}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <figcaption className={`mt-4 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>
        {caption ? `${caption} ` : ""}
        Bold values are best within their metric column.
      </figcaption>
    </figure>
  );
}

function formatMetricHeading(
  label: string,
  direction: AblationMetric["direction"],
) {
  if (!direction || /[↑↓]/.test(label)) {
    return label;
  }

  return `${label}\u00A0${direction === "lower" ? "↓" : "↑"}`;
}
