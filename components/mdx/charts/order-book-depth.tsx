"use client";

import React, { useMemo, useState } from "react";
import {
  mdxBreakoutClass,
  mdxEmptyStateClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

export type OrderBookLevel = {
  price: number;
  size: number;
  label?: string;
};

export type CumulativeOrderBookLevel = OrderBookLevel & {
  cumulative: number;
};

export type OrderBookAnalysis = {
  bids: CumulativeOrderBookLevel[];
  asks: CumulativeOrderBookLevel[];
  bestBid: number | null;
  bestAsk: number | null;
  midPrice: number | null;
  spreadPrice: number | null;
  spreadTicks: number | null;
  spreadBps: number | null;
  totalBidSize: number;
  totalAskSize: number;
  imbalance: number | null;
  crossed: boolean;
  spreadGuardStatus: "pass" | "hold" | null;
};

export type MarketSweepResult = {
  side: "buy" | "sell";
  requestedQty: number;
  filledQty: number;
  unfilledQty: number;
  vwap: number | null;
  touchPrice: number | null;
  worstPrice: number | null;
  levelsConsumed: number;
  slippageVsTouchBps: number | null;
  slippageVsMidBps: number | null;
  slippageVsMidTicks: number | null;
};

export type OrderBookDepthProps = {
  id?: string;
  symbol?: string;
  title?: string;
  description?: string;
  caption?: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  tickSize?: number;
  /** Optional spread guard ceiling in ticks (e.g. max_spread_ticks). */
  maxSpreadTicks?: number;
  priceDecimals?: number;
  unitLabel?: string;
  /** Initial interactive market-sweep lot size (defaults to 0 = off until clicked). */
  defaultSweepQty?: number;
  defaultSweepSide?: "buy" | "sell";
  /** "us" = green bids / rust asks (default); "cn" = red bids / green asks. */
  colorScheme?: "us" | "cn";
  wide?: boolean;
};

export function analyzeOrderBook(
  bids: OrderBookLevel[],
  asks: OrderBookLevel[],
  options: { tickSize?: number; maxSpreadTicks?: number } = {}
): OrderBookAnalysis {
  const cleanBids = bids
    .filter(l => Number.isFinite(l.price) && Number.isFinite(l.size) && l.size > 0)
    .sort((a, b) => b.price - a.price);

  const cleanAsks = asks
    .filter(l => Number.isFinite(l.price) && Number.isFinite(l.size) && l.size > 0)
    .sort((a, b) => a.price - b.price);

  let cumBid = 0;
  const cumBids: CumulativeOrderBookLevel[] = cleanBids.map(level => {
    cumBid += level.size;
    return { ...level, cumulative: cumBid };
  });

  let cumAsk = 0;
  const cumAsks: CumulativeOrderBookLevel[] = cleanAsks.map(level => {
    cumAsk += level.size;
    return { ...level, cumulative: cumAsk };
  });

  const bestBid = cumBids[0]?.price ?? null;
  const bestAsk = cumAsks[0]?.price ?? null;
  const midPrice =
    bestBid !== null && bestAsk !== null ? (bestBid + bestAsk) / 2 : null;
  const spreadPrice =
    bestBid !== null && bestAsk !== null ? bestAsk - bestBid : null;
  const tickSize =
    options.tickSize && Number.isFinite(options.tickSize) && options.tickSize > 0
      ? options.tickSize
      : null;
  const spreadTicks =
    spreadPrice !== null && tickSize !== null ? spreadPrice / tickSize : null;
  const spreadBps =
    spreadPrice !== null && midPrice !== null && midPrice > 0
      ? (spreadPrice / midPrice) * 10_000
      : null;

  const totalDepth = cumBid + cumAsk;
  const imbalance = totalDepth > 0 ? (cumBid - cumAsk) / totalDepth : null;
  const crossed =
    bestBid !== null && bestAsk !== null ? bestBid >= bestAsk : false;

  let spreadGuardStatus: "pass" | "hold" | null = null;
  if (
    typeof options.maxSpreadTicks === "number" &&
    Number.isFinite(options.maxSpreadTicks) &&
    options.maxSpreadTicks >= 0
  ) {
    if (bestBid === null || bestAsk === null || spreadTicks === null) {
      spreadGuardStatus = "hold";
    } else {
      spreadGuardStatus =
        spreadTicks <= options.maxSpreadTicks + 1e-9 ? "pass" : "hold";
    }
  }

  return {
    bids: cumBids,
    asks: cumAsks,
    bestBid,
    bestAsk,
    midPrice,
    spreadPrice,
    spreadTicks,
    spreadBps,
    totalBidSize: cumBid,
    totalAskSize: cumAsk,
    imbalance,
    crossed,
    spreadGuardStatus,
  };
}

export function simulateMarketSweep(
  levels: CumulativeOrderBookLevel[],
  side: "buy" | "sell",
  qty: number,
  midPrice: number | null,
  tickSize?: number
): MarketSweepResult {
  const requestedQty = Number.isFinite(qty) && qty > 0 ? qty : 0;
  if (requestedQty === 0 || levels.length === 0) {
    return {
      side,
      requestedQty,
      filledQty: 0,
      unfilledQty: requestedQty,
      vwap: null,
      touchPrice: levels[0]?.price ?? null,
      worstPrice: null,
      levelsConsumed: 0,
      slippageVsTouchBps: null,
      slippageVsMidBps: null,
      slippageVsMidTicks: null,
    };
  }

  let remaining = requestedQty;
  let notional = 0;
  let filledQty = 0;
  let levelsConsumed = 0;
  let worstPrice: number | null = null;
  const touchPrice = levels[0].price;

  for (const level of levels) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, level.size);
    notional += take * level.price;
    filledQty += take;
    remaining -= take;
    levelsConsumed += 1;
    worstPrice = level.price;
  }

  const vwap = filledQty > 0 ? notional / filledQty : null;
  const sign = side === "buy" ? 1 : -1;

  const slippageVsTouchBps =
    vwap !== null && touchPrice > 0
      ? ((sign * (vwap - touchPrice)) / touchPrice) * 10_000
      : null;

  const slippageVsMidBps =
    vwap !== null && midPrice !== null && midPrice > 0
      ? ((sign * (vwap - midPrice)) / midPrice) * 10_000
      : null;

  const slippageVsMidTicks =
    vwap !== null &&
    midPrice !== null &&
    tickSize &&
    Number.isFinite(tickSize) &&
    tickSize > 0
      ? (sign * (vwap - midPrice)) / tickSize
      : null;

  return {
    side,
    requestedQty,
    filledQty,
    unfilledQty: Math.max(0, requestedQty - filledQty),
    vwap,
    touchPrice,
    worstPrice,
    levelsConsumed,
    slippageVsTouchBps,
    slippageVsMidBps,
    slippageVsMidTicks,
  };
}

function formatPrice(value: number | null, decimals: number): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toFixed(decimals);
}

function formatSignedBps(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  const sign = value > 0.005 ? "+" : "";
  return `${sign}${value.toFixed(1)} bps`;
}

export function OrderBookDepth({
  id,
  symbol,
  title,
  description,
  caption,
  bids,
  asks,
  tickSize,
  maxSpreadTicks,
  priceDecimals = 1,
  unitLabel = "lots",
  defaultSweepQty = 0,
  defaultSweepSide = "buy",
  colorScheme = "us",
  wide = true,
}: OrderBookDepthProps) {
  const analysis = useMemo(
    () => analyzeOrderBook(bids, asks, { tickSize, maxSpreadTicks }),
    [bids, asks, tickSize, maxSpreadTicks]
  );

  const [sweepSide, setSweepSide] = useState<"buy" | "sell">(defaultSweepSide);
  const [sweepQty, setSweepQty] = useState<number>(Math.max(0, defaultSweepQty));

  const sweep = useMemo(() => {
    const bookSide = sweepSide === "buy" ? analysis.asks : analysis.bids;
    return simulateMarketSweep(
      bookSide,
      sweepSide,
      sweepQty,
      analysis.midPrice,
      tickSize
    );
  }, [analysis.asks, analysis.bids, analysis.midPrice, sweepQty, sweepSide, tickSize]);

  if (analysis.bids.length === 0 && analysis.asks.length === 0) {
    return (
      <div className={mdxEmptyStateClass}>
        Add bid or ask levels to render an order-book depth view.
      </div>
    );
  }

  const bidColor = colorScheme === "cn" ? "var(--chart-down)" : "var(--chart-up)";
  const askColor = colorScheme === "cn" ? "var(--chart-up)" : "var(--chart-down)";

  const maxSideDepth = Math.max(
    analysis.totalBidSize,
    analysis.totalAskSize,
    1
  );
  const presetQtys = buildSweepPresets(maxSideDepth, defaultSweepQty);

  return (
    <figure
      id={id}
      data-reference-kind={id ? "chart" : undefined}
      className={`my-10 scroll-mt-40 font-sans ${wide ? mdxBreakoutClass : ""}`.trim()}
    >
      {title || description || symbol ? (
        <div className={`mb-4 flex flex-wrap items-baseline justify-between gap-3 ${mdxProseColumnClass}`}>
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              {symbol ? (
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-strong)]">
                  {symbol}
                </span>
              ) : null}
              {title ? (
                <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-strong)]">
                  {title}
                </p>
              ) : null}
            </div>
            {description ? (
              <p className={`mt-1.5 ${mdxMutedTextClass}`}>{description}</p>
            ) : null}
          </div>

          {analysis.spreadGuardStatus ? (
            <span
              className={`rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] ${
                analysis.spreadGuardStatus === "pass"
                  ? "border-[var(--rule)] bg-[var(--surface)] text-[var(--chart-up)]"
                  : "border-[var(--chart-down)] bg-[var(--surface)] text-[var(--chart-down)]"
              }`}
            >
              Spread guard: {analysis.spreadGuardStatus.toUpperCase()}
              {maxSpreadTicks !== undefined ? ` (≤ ${maxSpreadTicks}t)` : ""}
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Summary KPI strip */}
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--rule)] py-3 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
        <span>
          Mid{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {formatPrice(analysis.midPrice, priceDecimals)}
          </strong>
        </span>
        <span>
          Spread{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {analysis.spreadPrice !== null
              ? formatPrice(analysis.spreadPrice, priceDecimals)
              : "—"}
          </strong>
          {analysis.spreadTicks !== null
            ? ` (${analysis.spreadTicks.toFixed(1)}t · ${formatSignedBps(analysis.spreadBps).replace(/^\+/, "")})`
            : analysis.spreadBps !== null
              ? ` (${analysis.spreadBps.toFixed(1)} bps)`
              : ""}
        </span>
        <span>
          Depth{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {analysis.totalBidSize} / {analysis.totalAskSize} {unitLabel}
          </strong>
        </span>
        {analysis.imbalance !== null ? (
          <span>
            Imbalance{" "}
            <strong className="font-medium text-[var(--ink-strong)]">
              {analysis.imbalance >= 0 ? "+" : ""}
              {(analysis.imbalance * 100).toFixed(1)}%
            </strong>
          </span>
        ) : null}
      </div>

      {/* Depth curve SVG + L2 Ladder */}
      <div className="border-y border-[var(--rule)] py-5">
        <DepthStepSvg
          analysis={analysis}
          bidColor={bidColor}
          askColor={askColor}
          priceDecimals={priceDecimals}
          unitLabel={unitLabel}
          sweep={sweep}
        />

        {/* Mirrored L2 Ladder */}
        <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[var(--rule)] pt-4 sm:grid-cols-2">
          <LadderSide
            title="Bids"
            levels={analysis.bids}
            maxCumulative={maxSideDepth}
            color={bidColor}
            priceDecimals={priceDecimals}
            consumedCount={sweepSide === "sell" ? sweep.levelsConsumed : 0}
            align="bid"
          />
          <LadderSide
            title="Asks"
            levels={analysis.asks}
            maxCumulative={maxSideDepth}
            color={askColor}
            priceDecimals={priceDecimals}
            consumedCount={sweepSide === "buy" ? sweep.levelsConsumed : 0}
            align="ask"
          />
        </div>

        {/* Interactive market sweep simulator */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-4 text-[12px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-subtle)]">
              Sweep
            </span>
            <div className="inline-flex overflow-hidden rounded border border-[var(--rule)] font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setSweepSide("buy")}
                className={`px-2.5 py-1 transition-colors ${
                  sweepSide === "buy"
                    ? "bg-[var(--ink-strong)] text-[var(--paper)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-strong)]"
                }`}
              >
                Buy (Asks)
              </button>
              <button
                type="button"
                onClick={() => setSweepSide("sell")}
                className={`border-l border-[var(--rule)] px-2.5 py-1 transition-colors ${
                  sweepSide === "sell"
                    ? "bg-[var(--ink-strong)] text-[var(--paper)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-strong)]"
                }`}
              >
                Sell (Bids)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1 font-mono text-[11px]">
              {[0, ...presetQtys].map(qty => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setSweepQty(qty)}
                  className={`rounded border px-2 py-1 tabular-nums transition-colors ${
                    sweepQty === qty
                      ? "border-[var(--ink-strong)] bg-[var(--surface)] font-medium text-[var(--ink-strong)]"
                      : "border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--ink-muted)] hover:text-[var(--ink-strong)]"
                  }`}
                >
                  {qty === 0 ? "Off" : `${qty} ${unitLabel}`}
                </button>
              ))}
            </div>
          </div>

          {sweep.requestedQty > 0 ? (
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
              <span>
                VWAP{" "}
                <strong className="font-medium text-[var(--ink-strong)]">
                  {formatPrice(sweep.vwap, priceDecimals)}
                </strong>
              </span>
              <span>
                vs Mid{" "}
                <strong className="font-medium text-[var(--ink-strong)]">
                  {formatSignedBps(sweep.slippageVsMidBps)}
                </strong>
              </span>
              <span>
                Levels{" "}
                <strong className="font-medium text-[var(--ink-strong)]">
                  {sweep.levelsConsumed}
                </strong>
              </span>
              {sweep.unfilledQty > 0 ? (
                <span className="font-medium text-[var(--chart-down)]">
                  Unfilled: {sweep.unfilledQty} {unitLabel}
                </span>
              ) : null}
            </div>
          ) : (
            <span className="font-mono text-[11px] text-[var(--ink-subtle)]">
              Select a size to simulate book walk and VWAP slippage.
            </span>
          )}
        </div>
      </div>

      {caption ? (
        <figcaption className={`mt-3.5 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function buildSweepPresets(maxDepth: number, defaultQty = 0): number[] {
  const candidates = [
    Math.max(1, Math.round(maxDepth * 0.15)),
    Math.max(2, Math.round(maxDepth * 0.45)),
    Math.max(3, Math.round(maxDepth * 0.85)),
  ];
  if (defaultQty > 0) {
    const closeIdx = candidates.findIndex(
      value => Math.abs(value - defaultQty) / Math.max(defaultQty, 1) <= 0.25
    );
    if (closeIdx >= 0) {
      candidates[closeIdx] = defaultQty;
    } else {
      candidates.push(defaultQty);
    }
  }
  return Array.from(new Set(candidates)).sort((a, b) => a - b);
}

function DepthStepSvg({
  analysis,
  bidColor,
  askColor,
  priceDecimals,
  unitLabel,
  sweep,
}: {
  analysis: OrderBookAnalysis;
  bidColor: string;
  askColor: string;
  priceDecimals: number;
  unitLabel: string;
  sweep: MarketSweepResult;
}) {
  const width = 760;
  const height = 210;
  const pad = { top: 18, right: 20, bottom: 34, left: 56 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const allPrices = [
    ...analysis.bids.map(b => b.price),
    ...analysis.asks.map(a => a.price),
  ];
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const priceSpan = Math.max(maxP - minP, 1e-6);
  const maxCum = Math.max(analysis.totalBidSize, analysis.totalAskSize, 1);

  const xOf = (price: number) =>
    pad.left + ((price - minP) / priceSpan) * innerW;
  const yOf = (cum: number) =>
    pad.top + innerH - (cum / maxCum) * innerH;

  // Build bid step polyline from bestBid leftward to deepest bid
  const buildStepPath = (
    levels: CumulativeOrderBookLevel[],
    closeToBottom: boolean
  ): string => {
    if (levels.length === 0) return "";
    const parts: string[] = [];
    const first = levels[0];
    parts.push(`M ${xOf(first.price).toFixed(1)} ${yOf(0).toFixed(1)}`);
    for (let i = 0; i < levels.length; i += 1) {
      const cur = levels[i];
      const x = xOf(cur.price);
      const y = yOf(cur.cumulative);
      parts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
      if (i + 1 < levels.length) {
        const nextX = xOf(levels[i + 1].price);
        parts.push(`L ${nextX.toFixed(1)} ${y.toFixed(1)}`);
      }
    }
    if (closeToBottom) {
      const last = levels[levels.length - 1];
      parts.push(`L ${xOf(last.price).toFixed(1)} ${yOf(0).toFixed(1)} Z`);
    }
    return parts.join(" ");
  };

  const bidFill = buildStepPath(analysis.bids, true);
  const bidLine = buildStepPath(analysis.bids, false);
  const askFill = buildStepPath(analysis.asks, true);
  const askLine = buildStepPath(analysis.asks, false);

  const yTicks = [0, 0.5, 1].map(f => Math.round(f * maxCum));
  const xTicks = [minP, analysis.midPrice ?? (minP + maxP) / 2, maxP];

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[540px]"
        role="img"
        aria-label="Cumulative order-book depth chart"
      >
        {/* Y gridlines */}
        {yTicks.map((val, idx) => {
          const y = yOf(val);
          return (
            <g key={`y-${idx}`}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="var(--rule)"
                strokeWidth={idx === 0 ? 1 : 0.75}
                strokeDasharray={idx === 0 ? undefined : "3 4"}
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="var(--ink-muted)"
                className="font-mono tabular-nums"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Bid & Ask staircase areas */}
        {bidFill ? (
          <path d={bidFill} fill={bidColor} fillOpacity={0.14} />
        ) : null}
        {bidLine ? (
          <path d={bidLine} fill="none" stroke={bidColor} strokeWidth={1.75} />
        ) : null}
        {askFill ? (
          <path d={askFill} fill={askColor} fillOpacity={0.14} />
        ) : null}
        {askLine ? (
          <path d={askLine} fill="none" stroke={askColor} strokeWidth={1.75} />
        ) : null}

        {/* Mid price marker */}
        {analysis.midPrice !== null ? (
          <line
            x1={xOf(analysis.midPrice)}
            x2={xOf(analysis.midPrice)}
            y1={pad.top}
            y2={pad.top + innerH}
            stroke="var(--ink-subtle)"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        ) : null}

        {/* Sweep VWAP vertical marker */}
        {sweep.vwap !== null ? (
          <g>
            <line
              x1={xOf(sweep.vwap)}
              x2={xOf(sweep.vwap)}
              y1={pad.top}
              y2={pad.top + innerH}
              stroke="var(--ink-strong)"
              strokeWidth={1.5}
            />
            <text
              x={xOf(sweep.vwap)}
              y={pad.top - 5}
              textAnchor="middle"
              fontSize="10"
              fill="var(--ink-strong)"
              className="font-mono tabular-nums"
            >
              VWAP {formatPrice(sweep.vwap, priceDecimals)}
            </text>
          </g>
        ) : null}

        {/* X axis labels */}
        {xTicks.map((price, idx) => {
          const anchor =
            idx === 0 ? "start" : idx === xTicks.length - 1 ? "end" : "middle";
          return (
            <text
              key={`x-${idx}`}
              x={xOf(price)}
              y={pad.top + innerH + 20}
              textAnchor={anchor}
              fontSize="10.5"
              fill="var(--ink-muted)"
              className="font-mono tabular-nums"
            >
              {formatPrice(price, priceDecimals)}
            </text>
          );
        })}

        <text
          x={pad.left}
          y={pad.top - 6}
          textAnchor="start"
          fontSize="9.5"
          fill="var(--ink-subtle)"
          className="font-mono"
        >
          Cum ({unitLabel})
        </text>
      </svg>
    </div>
  );
}

function LadderSide({
  title,
  levels,
  maxCumulative,
  color,
  priceDecimals,
  consumedCount,
  align,
}: {
  title: string;
  levels: CumulativeOrderBookLevel[];
  maxCumulative: number;
  color: string;
  priceDecimals: number;
  consumedCount: number;
  align: "bid" | "ask";
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-subtle)]">
        <span>{title}</span>
        <span>Size / Cum</span>
      </div>
      <ul className="space-y-1 font-mono text-[12px] tabular-nums">
        {levels.map((level, idx) => {
          const widthPct = Math.min(100, (level.cumulative / maxCumulative) * 100);
          const isConsumed = idx < consumedCount;
          return (
            <li
              key={`${align}-${level.price}-${idx}`}
              className={`relative flex items-center justify-between overflow-hidden rounded-[2px] px-2 py-1 ${
                isConsumed
                  ? "ring-1 ring-inset ring-[var(--ink-strong)]"
                  : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0"
                style={{
                  width: `${widthPct.toFixed(1)}%`,
                  backgroundColor: color,
                  opacity: isConsumed ? 0.24 : 0.1,
                }}
              />
              <span className="relative font-medium text-[var(--ink-strong)]">
                {formatPrice(level.price, priceDecimals)}
                {level.label ? (
                  <span className="ml-2 text-[10px] font-normal text-[var(--ink-muted)]">
                    {level.label}
                  </span>
                ) : null}
              </span>
              <span className="relative text-[var(--ink-muted)]">
                <strong className="font-medium text-[var(--ink-strong)]">
                  {level.size}
                </strong>{" "}
                / {level.cumulative}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
