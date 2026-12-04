import {
  mdxBreakoutClass,
  mdxDataTableFrameClass,
  mdxDataTableHeadClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

export type MetricTableMetric = {
  key: string;
  label: string;
  direction?: "higher" | "lower";
  format?: "number" | "percent" | "integer" | "bps" | "currency";
};

export type MetricTableRow = {
  label: string;
  values: Record<string, string | number>;
  tag?: string;
  note?: string;
  featured?: boolean;
};

type MetricTableProps = {
  id?: string;
  title?: string;
  caption?: string;
  rowLabel?: string;
  metrics: MetricTableMetric[];
  rows: MetricTableRow[];
  wide?: boolean;
};

export function MetricTable({
  id,
  title,
  caption,
  rowLabel = "Model",
  metrics,
  rows,
  wide = true,
}: MetricTableProps) {
  const bestValues = metrics.reduce<Record<string, number | null>>((map, metric) => {
    const numericValues = rows
      .map(row => row.values[metric.key])
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value));

    if (!numericValues.length) {
      map[metric.key] = null;
      return map;
    }

    map[metric.key] =
      metric.direction === "lower"
        ? Math.min(...numericValues)
        : Math.max(...numericValues);

    return map;
  }, {});

  return (
    <figure
      id={id}
      data-reference-kind={id ? "table" : undefined}
      className={`my-10 scroll-mt-40 font-sans ${wide ? mdxBreakoutClass : ""}`.trim()}
    >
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
                {rowLabel}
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
              <tr
                key={row.label}
                className={`border-t border-[var(--rule)] ${
 row.featured ? "bg-[var(--surface)]" : ""
 }`}
              >
                <th scope="row" className="py-3 pr-4 text-left font-normal text-[var(--ink)]">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <div className="whitespace-nowrap font-medium text-[var(--ink-strong)]">
                      {row.label}
                    </div>
                    {row.tag ? (
                      <span className="whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                        {row.tag}
                      </span>
                    ) : null}
                  </div>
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
                    <td
                      key={metric.key}
                      className="whitespace-nowrap px-3 py-3 text-[var(--ink)] last:pr-0"
                    >
                      <span
                        className={`font-mono text-[13px] tabular-nums ${
 isBest
 ? "font-semibold text-[var(--ink-strong)]"
 : "text-[var(--ink)]"
 }`}
                      >
                        {formatMetricValue(value, metric.format)}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(caption || metrics.some(metric => metric.direction)) ? (
        <figcaption className={`mt-4 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>
          {caption ? `${caption} ` : ""}
          {metrics.some(metric => metric.direction)
            ? "Bold values are best within their metric column."
            : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function formatMetricHeading(
  label: string,
  direction: MetricTableMetric["direction"],
) {
  if (!direction || /[↑↓]/.test(label)) {
    return label;
  }

  return `${label}\u00A0${direction === "lower" ? "↓" : "↑"}`;
}

function formatMetricValue(
  value: string | number | undefined,
  format: MetricTableMetric["format"] = "number",
) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return String(value ?? "-");
  }

  switch (format) {
    case "percent": {
      const normalized = Math.abs(value) <= 1 ? value * 100 : value;
      return `${normalized.toFixed(2)}%`;
    }
    case "integer":
      return value.toFixed(0);
    case "bps": {
      const normalized = Math.abs(value) <= 1 ? value * 10000 : value;
      return `${normalized.toFixed(0)} bps`;
    }
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      }).format(value);
    default:
      return Math.abs(value) >= 10 ? value.toFixed(2) : value.toFixed(3);
  }
}
