import {
  mdxEmptyStateClass,
  mdxMutedTextClass,
} from "../surface";

type ConfusionMatrixProps = {
  title?: string;
  caption?: string;
  labels: string[];
  values: number[][];
  normalize?: boolean;
};

export function ConfusionMatrix({
  title,
  caption,
  labels,
  values,
  normalize = true,
}: ConfusionMatrixProps) {
  const matrix = normalizeMatrix(values, labels.length);
  const displayMatrix = normalize ? normalizeRows(matrix) : matrix;
  const flat = displayMatrix.flat().filter(Number.isFinite);

  if (!labels.length || !flat.length) {
    return <div className={mdxEmptyStateClass}>Add class labels and matrix values to render the confusion matrix.</div>;
  }

  const max = Math.max(...flat, 0.0001);

  return (
    <figure className="my-10 font-sans">
      {title ? (
        <div className="mb-5">
          <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-strong)]">{title}</p>
        </div>
      ) : null}

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs uppercase tracking-[0.22em] text-[var(--ink-muted)]">
                Actual / Predicted
              </th>
              {labels.map(label => (
                <th
                  key={`pred-${label}`}
                  className="px-3 py-2 text-center font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((rowLabel, rowIndex) => (
              <tr key={`row-${rowLabel}`}>
                <th scope="row" className="px-3 py-3 text-left font-semibold text-[var(--ink-strong)]">
                  {rowLabel}
                </th>
                {labels.map((columnLabel, columnIndex) => {
                  const value = displayMatrix[rowIndex]?.[columnIndex] ?? 0;
                  const ratio = value / max;
                  const isDiagonal = rowIndex === columnIndex;

                  return (
                    <td key={`${rowLabel}-${columnLabel}`} className="border border-[var(--paper)] p-0.5">
                      <div
                        className="px-3 py-3 text-center text-sm font-semibold tabular-nums"
                        style={{
                          backgroundColor: isDiagonal
                            ? `color-mix(in srgb, var(--chart-up) ${Math.round(12 + ratio * 68)}%, var(--surface))`
                            : `color-mix(in srgb, var(--chart-1) ${Math.round(6 + ratio * 58)}%, var(--surface))`,
                          color: ratio > 0.62 ? "var(--chart-bar-ink)" : "var(--ink-strong)",
                          boxShadow: isDiagonal
                            ? "inset 0 0 0 1px color-mix(in srgb, var(--chart-up) 42%, transparent)"
                            : "inset 0 0 0 1px var(--rule)",
                        }}
                      >
                        {normalize ? `${(value * 100).toFixed(1)}%` : value.toFixed(0)}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption ? <figcaption className={`mt-4 ${mdxMutedTextClass}`}>{caption}</figcaption> : null}
    </figure>
  );
}

function normalizeMatrix(values: number[][], size: number) {
  return Array.from({ length: size }, (_, rowIndex) =>
    Array.from({ length: size }, (_, columnIndex) => {
      const value = values[rowIndex]?.[columnIndex];
      return typeof value === "number" && Number.isFinite(value) ? value : 0;
    }),
  );
}

function normalizeRows(matrix: number[][]) {
  return matrix.map(row => {
    const sum = row.reduce((total, value) => total + value, 0);
    if (!sum) {
      return row.map(() => 0);
    }

    return row.map(value => value / sum);
  });
}
