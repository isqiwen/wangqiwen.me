import React from "react";
import {
  mdxBreakoutClass,
  mdxDataTableFrameClass,
  mdxDataTableHeadClass,
  mdxEmptyStateClass,
  mdxMutedTextClass,
} from "../surface";

export type TradeSide = "buy" | "sell";
export type ReconciliationStatus = "matched" | "slippage" | "partial" | "missed";

export type ReconciliationRow = {
  timestamp: string;
  instrument: string;
  side: TradeSide;
  refPrice: number;
  actualPrice: number | null;
  refQty: number;
  actualQty: number;
  pnlDelta?: number;
  status?: ReconciliationStatus;
  note?: string;
};

export type ReconciliationSummary = {
  count: number;
  matchedCount: number;
  driftedCount: number;
  partialCount: number;
  missedCount: number;
  meanSlippageBps: number | null;
  maxAbsSlippageBps: number | null;
  totalQtyDelta: number;
  totalPnlDelta: number | null;
};

type ReconciliationTableProps = {
  id?: string;
  title?: string;
  description?: string;
  caption?: string;
  rows: ReconciliationRow[];
  referenceLabel?: string;
  actualLabel?: string;
  priceDecimals?: number;
  currencySymbol?: string;
  slippageThresholdBps?: number;
  wide?: boolean;
};

/**
 * Signed adverse execution slippage in basis points (bps):
 * positive = worse fill than reference (higher buy / lower sell),
 * negative = price improvement.
 */
export function computeSlippageBps(
  refPrice: number,
  actualPrice: number | null,
  side: TradeSide
): number | null {
  if (
    actualPrice === null ||
    !Number.isFinite(refPrice) ||
    !Number.isFinite(actualPrice) ||
    refPrice <= 0
  ) {
    return null;
  }

  const diff = side === "buy" ? actualPrice - refPrice : refPrice - actualPrice;
  return (diff / refPrice) * 10_000;
}

export function resolveReconciliationStatus(
  row: ReconciliationRow,
  slippageThresholdBps = 5
): ReconciliationStatus {
  if (row.status) {
    return row.status;
  }
  if (row.actualPrice === null || row.actualQty === 0) {
    return "missed";
  }
  if (row.actualQty !== row.refQty) {
    return "partial";
  }
  const slippage = computeSlippageBps(row.refPrice, row.actualPrice, row.side);
  if (slippage !== null && Math.abs(slippage) > slippageThresholdBps) {
    return "slippage";
  }
  return "matched";
}

export function summarizeReconciliation(
  rows: ReconciliationRow[],
  slippageThresholdBps = 5
): ReconciliationSummary {
  let matchedCount = 0;
  let driftedCount = 0;
  let partialCount = 0;
  let missedCount = 0;
  let totalQtyDelta = 0;
  let pnlSum = 0;
  let hasPnl = false;
  const slippages: number[] = [];

  for (const row of rows) {
    const status = resolveReconciliationStatus(row, slippageThresholdBps);
    if (status === "matched") matchedCount += 1;
    else if (status === "slippage") driftedCount += 1;
    else if (status === "partial") partialCount += 1;
    else missedCount += 1;

    totalQtyDelta += row.actualQty - row.refQty;

    const slip = computeSlippageBps(row.refPrice, row.actualPrice, row.side);
    if (slip !== null) {
      slippages.push(slip);
    }

    if (typeof row.pnlDelta === "number" && Number.isFinite(row.pnlDelta)) {
      pnlSum += row.pnlDelta;
      hasPnl = true;
    }
  }

  const meanSlippageBps = slippages.length
    ? slippages.reduce((sum, val) => sum + val, 0) / slippages.length
    : null;
  const maxAbsSlippageBps = slippages.length
    ? Math.max(...slippages.map(val => Math.abs(val)))
    : null;

  return {
    count: rows.length,
    matchedCount,
    driftedCount,
    partialCount,
    missedCount,
    meanSlippageBps,
    maxAbsSlippageBps,
    totalQtyDelta,
    totalPnlDelta: hasPnl ? pnlSum : null,
  };
}

export function ReconciliationTable({
  id,
  title,
  description,
  caption,
  rows,
  referenceLabel = "Backtest",
  actualLabel = "Live",
  priceDecimals = 2,
  currencySymbol = "",
  slippageThresholdBps = 5,
  wide = true,
}: ReconciliationTableProps) {
  if (!rows.length) {
    return (
      <div className={mdxEmptyStateClass}>
        Add at least one trade row to render a reconciliation table.
      </div>
    );
  }

  const summary = summarizeReconciliation(rows, slippageThresholdBps);
  const showPnlColumn = summary.totalPnlDelta !== null;

  return (
    <figure
      id={id}
      data-reference-kind={id ? "table" : undefined}
      className={`my-10 scroll-mt-32 ${wide ? mdxBreakoutClass : ""}`.trim()}
    >
      {title || description ? (
        <div className="mb-4">
          {title ? (
            <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-strong)]">
              {title}
            </p>
          ) : null}
          {description ? (
            <p className={`mt-1.5 ${mdxMutedTextClass}`}>{description}</p>
          ) : null}
        </div>
      ) : null}

      {/* Summary KPI strip */}
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--rule)] py-3 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
        <span>
          Fills{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {summary.count}
          </strong>
        </span>
        <span>
          Matched{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {summary.matchedCount}/{summary.count}
          </strong>
        </span>
        {summary.meanSlippageBps !== null ? (
          <span>
            Mean slip{" "}
            <strong
              className={`font-medium ${slippageColorClass(summary.meanSlippageBps, slippageThresholdBps)}`}
            >
              {formatSignedBps(summary.meanSlippageBps)}
            </strong>
          </span>
        ) : null}
        {summary.maxAbsSlippageBps !== null ? (
          <span>
            Max |slip|{" "}
            <strong className="font-medium text-[var(--ink-strong)]">
              {summary.maxAbsSlippageBps.toFixed(1)} bps
            </strong>
          </span>
        ) : null}
        <span>
          Qty Δ{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {formatSignedInteger(summary.totalQtyDelta)}
          </strong>
        </span>
        {summary.totalPnlDelta !== null ? (
          <span>
            PnL Δ{" "}
            <strong
              className={`font-medium ${
                summary.totalPnlDelta < 0
                  ? "text-[var(--code-deleted)]"
                  : summary.totalPnlDelta > 0
                    ? "text-[var(--code-inserted)]"
                    : "text-[var(--ink-strong)]"
              }`}
            >
              {formatSignedCurrency(summary.totalPnlDelta, currencySymbol)}
            </strong>
          </span>
        ) : null}
      </div>

      <div className={`${mdxDataTableFrameClass} mt-0`}>
        <table className="w-full min-w-[680px] border-collapse text-[13px]">
          <thead className={mdxDataTableHeadClass}>
            <tr className="font-mono text-[11.5px] text-[var(--ink-muted)]">
              <th scope="col" className="px-3 py-2.5 text-left font-normal">
                Time · Instrument
              </th>
              <th scope="col" className="px-3 py-2.5 text-left font-normal">
                Side
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-normal">
                {referenceLabel} Px
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-normal">
                {actualLabel} Px
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-normal">
                Slippage
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-normal">
                Qty ({actualLabel}/{referenceLabel})
              </th>
              {showPnlColumn ? (
                <th scope="col" className="px-3 py-2.5 text-right font-normal">
                  PnL Δ
                </th>
              ) : null}
              <th scope="col" className="px-3 py-2.5 text-right font-normal">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const status = resolveReconciliationStatus(
                row,
                slippageThresholdBps
              );
              const slip = computeSlippageBps(
                row.refPrice,
                row.actualPrice,
                row.side
              );

              return (
                <tr
                  key={`${row.timestamp}-${row.instrument}-${index}`}
                  className="border-t border-[var(--rule)] align-top"
                >
                  <th scope="row" className="px-3 py-3 text-left font-normal">
                    <div className="font-mono text-[12.5px] font-medium text-[var(--ink-strong)]">
                      {row.instrument}
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                      {row.timestamp}
                    </div>
                    {row.note ? (
                      <div className="mt-1 font-sans text-[12px] leading-snug text-[var(--ink-muted)]">
                        {row.note}
                      </div>
                    ) : null}
                  </th>
                  <td className="px-3 py-3 font-mono text-[11.5px] uppercase text-[var(--ink-strong)]">
                    {row.side}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-[var(--ink-muted)]">
                    {row.refPrice.toFixed(priceDecimals)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-[var(--ink-strong)]">
                    {row.actualPrice === null
                      ? "—"
                      : row.actualPrice.toFixed(priceDecimals)}
                  </td>
                  <td
                    className={`px-3 py-3 text-right font-mono tabular-nums ${
                      slip === null
                        ? "text-[var(--ink-muted)]"
                        : slippageColorClass(slip, slippageThresholdBps)
                    }`}
                  >
                    {slip === null ? "—" : formatSignedBps(slip)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-[var(--ink-strong)]">
                    {row.actualQty}/{row.refQty}
                  </td>
                  {showPnlColumn ? (
                    <td
                      className={`px-3 py-3 text-right font-mono tabular-nums ${
                        typeof row.pnlDelta !== "number"
                          ? "text-[var(--ink-muted)]"
                          : row.pnlDelta < 0
                            ? "text-[var(--code-deleted)]"
                            : row.pnlDelta > 0
                              ? "text-[var(--code-inserted)]"
                              : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {typeof row.pnlDelta === "number"
                        ? formatSignedCurrency(row.pnlDelta, currencySymbol)
                        : "—"}
                    </td>
                  ) : null}
                  <td className="px-3 py-3 text-right font-mono text-[11px] uppercase">
                    <span className={statusBadgeClass(status)}>
                      {formatStatusLabel(status)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {caption ? (
        <figcaption className={`mt-3 ${mdxMutedTextClass}`}>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function slippageColorClass(bps: number, thresholdBps: number): string {
  if (bps > thresholdBps) {
    return "text-[var(--code-deleted)]";
  }
  if (bps < -thresholdBps) {
    return "text-[var(--code-inserted)]";
  }
  return "text-[var(--ink-strong)]";
}

function statusBadgeClass(status: ReconciliationStatus): string {
  switch (status) {
    case "matched":
      return "text-[var(--code-inserted)]";
    case "slippage":
    case "partial":
      return "text-[var(--code-number)]";
    case "missed":
      return "text-[var(--code-deleted)]";
  }
}

function formatStatusLabel(status: ReconciliationStatus): string {
  switch (status) {
    case "matched":
      return "MATCH";
    case "slippage":
      return "DRIFT";
    case "partial":
      return "PARTIAL";
    case "missed":
      return "MISSED";
  }
}

function formatSignedBps(bps: number): string {
  const sign = bps > 0 ? "+" : "";
  return `${sign}${bps.toFixed(1)} bps`;
}

function formatSignedInteger(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}`;
}

function formatSignedCurrency(value: number, symbol: string): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(value).toFixed(2)}`;
}
