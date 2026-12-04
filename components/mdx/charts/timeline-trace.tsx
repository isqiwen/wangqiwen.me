"use client";

import React, { useMemo, useState } from "react";
import {
  mdxBreakoutClass,
  mdxEmptyStateClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

export type TimelineTraceEvent = {
  name: string;
  lane: string;
  startUs: number;
  durationUs: number;
  color?: string;
  detail?: string;
};

/** Subset of Chrome Trace / Perfetto duration events (`ph: "X"`). */
export type ChromeTraceEvent = {
  name: string;
  cat?: string;
  ph?: string;
  ts: number;
  dur?: number;
  args?: Record<string, string | number | boolean>;
};

export type LaneSummary = {
  lane: string;
  eventCount: number;
  busy: number;
  utilizationPct: number;
  events: TimelineTraceEvent[];
};

export type OverlapSummary = {
  laneA: string;
  laneB: string;
  duration: number;
  ratioPct: number;
};

export type TimelineTraceAnalysis = {
  origin: number;
  makespan: number;
  totalEvents: number;
  lanes: LaneSummary[];
  overlap: OverlapSummary | null;
};

type TimelineTraceProps = {
  id?: string;
  title?: string;
  description?: string;
  caption?: string;
  events?: TimelineTraceEvent[];
  /** Directly accepts Chrome Trace / Perfetto `traceEvents` (`ph: "X"`). */
  traceEvents?: ChromeTraceEvent[];
  lanes?: string[];
  overlapLanes?: [string, string];
  unit?: "us" | "ms" | "ns" | "cycles";
  wide?: boolean;
};

const LANE_COLORS: Record<string, string> = {
  HOST: "var(--chart-6)",
  CPU: "var(--chart-6)",
  DMA: "var(--chart-2)",
  CUBE: "var(--chart-1)",
  VECTOR: "var(--chart-3)",
  CUDA: "var(--chart-1)",
  STREAM: "var(--chart-3)",
};

const FALLBACK_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function mergeIntervals(intervals: Array<[number, number]>): number {
  const valid = intervals.filter(
    ([start, end]) => Number.isFinite(start) && Number.isFinite(end) && end > start
  );
  if (valid.length === 0) {
    return 0;
  }
  const sorted = [...valid].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let total = 0;
  let [curStart, curEnd] = sorted[0];

  for (let i = 1; i < sorted.length; i += 1) {
    const [start, end] = sorted[i];
    if (start <= curEnd) {
      curEnd = Math.max(curEnd, end);
    } else {
      total += curEnd - curStart;
      curStart = start;
      curEnd = end;
    }
  }

  return total + (curEnd - curStart);
}

export function normalizeChromeTraceEvents(
  traceEvents: ChromeTraceEvent[]
): TimelineTraceEvent[] {
  return traceEvents
    .filter(
      event =>
        (!event.ph || event.ph === "X") &&
        Number.isFinite(event.ts) &&
        typeof event.dur === "number" &&
        Number.isFinite(event.dur) &&
        event.dur > 0
    )
    .map(event => ({
      name: event.name,
      lane: event.cat || "DEFAULT",
      startUs: event.ts,
      durationUs: event.dur ?? 0,
      detail: event.args
        ? Object.entries(event.args)
            .map(([key, value]) => `${key}=${String(value)}`)
            .join(", ")
        : undefined,
    }));
}

export function analyzeTimelineTrace(
  events: TimelineTraceEvent[],
  laneOrder?: string[],
  overlapLanes?: [string, string]
): TimelineTraceAnalysis {
  const valid = events.filter(
    event =>
      Number.isFinite(event.startUs) &&
      Number.isFinite(event.durationUs) &&
      event.durationUs > 0
  );

  if (valid.length === 0) {
    return {
      origin: 0,
      makespan: 0,
      totalEvents: 0,
      lanes: [],
      overlap: null,
    };
  }

  const origin = Math.min(...valid.map(event => event.startUs));
  const maxEnd = Math.max(
    ...valid.map(event => event.startUs + event.durationUs)
  );
  const makespan = Math.max(maxEnd - origin, 1e-9);

  const grouped = new Map<string, TimelineTraceEvent[]>();
  for (const event of valid) {
    const list = grouped.get(event.lane) ?? [];
    list.push(event);
    grouped.set(event.lane, list);
  }

  const orderedNames = laneOrder?.length
    ? [
        ...laneOrder.filter(name => grouped.has(name)),
        ...[...grouped.keys()].filter(name => !laneOrder.includes(name)),
      ]
    : [...grouped.keys()];

  const lanes: LaneSummary[] = orderedNames.map(lane => {
    const laneEvents = (grouped.get(lane) ?? []).sort(
      (a, b) => a.startUs - b.startUs
    );
    const busy = mergeIntervals(
      laneEvents.map(event => [event.startUs, event.startUs + event.durationUs])
    );
    return {
      lane,
      eventCount: laneEvents.length,
      busy,
      utilizationPct: (busy / makespan) * 100,
      events: laneEvents,
    };
  });

  const pair: [string, string] | null =
    overlapLanes ??
    (grouped.has("DMA") && grouped.has("CUBE") ? ["DMA", "CUBE"] : null);

  let overlap: OverlapSummary | null = null;
  if (pair && grouped.has(pair[0]) && grouped.has(pair[1])) {
    const [laneA, laneB] = pair;
    const intervalsA: Array<[number, number]> = (grouped.get(laneA) ?? []).map(
      e => [e.startUs, e.startUs + e.durationUs]
    );
    const intervalsB: Array<[number, number]> = (grouped.get(laneB) ?? []).map(
      e => [e.startUs, e.startUs + e.durationUs]
    );
    const busyA = mergeIntervals(intervalsA);
    const busyB = mergeIntervals(intervalsB);
    const union = mergeIntervals([...intervalsA, ...intervalsB]);
    const duration = Math.max(0, busyA + busyB - union);
    const denom = Math.min(busyA, busyB);
    overlap = {
      laneA,
      laneB,
      duration,
      ratioPct: denom > 0 ? (duration / denom) * 100 : 0,
    };
  }

  return {
    origin,
    makespan,
    totalEvents: valid.length,
    lanes,
    overlap,
  };
}

export function TimelineTrace({
  id,
  title,
  description,
  caption,
  events,
  traceEvents,
  lanes: laneOrder,
  overlapLanes,
  unit = "us",
  wide = true,
}: TimelineTraceProps) {
  const analysis = useMemo(() => {
    const combined = [
      ...(events ?? []),
      ...(traceEvents ? normalizeChromeTraceEvents(traceEvents) : []),
    ];
    return analyzeTimelineTrace(combined, laneOrder, overlapLanes);
  }, [events, traceEvents, laneOrder, overlapLanes]);

  const flatEvents = useMemo(
    () => analysis.lanes.flatMap(lane => lane.events),
    [analysis.lanes]
  );
  const [activeKey, setActiveKey] = useState<string>("");

  if (analysis.lanes.length === 0) {
    return (
      <div className={mdxEmptyStateClass}>
        Add at least one duration event to render a timeline trace.
      </div>
    );
  }

  const activeEvent =
    flatEvents.find(
      (event, index) => `${event.lane}-${event.name}-${index}` === activeKey
    ) ?? flatEvents[0];

  const tickCount = 5;
  const unitLabel = unit === "us" ? "µs" : unit;
  const ticks = Array.from({ length: tickCount + 1 }, (_, index) => ({
    pct: (index / tickCount) * 100,
    label: formatTickNumber((analysis.makespan * index) / tickCount),
  }));

  return (
    <figure
      id={id}
      data-reference-kind={id ? "chart" : undefined}
      className={`my-10 scroll-mt-40 font-sans ${wide ? mdxBreakoutClass : ""}`.trim()}
    >
      {title || description ? (
        <div className={`mb-4 ${mdxProseColumnClass}`}>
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

      {/* Summary metrics bar */}
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--rule)] py-3 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
        <span>
          Makespan{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {formatDuration(analysis.makespan, unit)}
          </strong>
        </span>
        <span>
          Events{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {analysis.totalEvents}
          </strong>
        </span>
        {analysis.overlap ? (
          <span>
            {analysis.overlap.laneA} ↔ {analysis.overlap.laneB} Overlap{" "}
            <strong className="font-medium text-[var(--ink-strong)]">
              {analysis.overlap.ratioPct.toFixed(1)}%
            </strong>{" "}
            ({formatDuration(analysis.overlap.duration, unit)})
          </span>
        ) : null}
      </div>

      {/* Swimlanes */}
      <div className="overflow-x-auto border-y border-[var(--rule)] bg-[var(--paper)]">
        <div className="min-w-[680px]">
          {/* Time axis header */}
          <div className="grid grid-cols-[9rem_minmax(0,1fr)] border-b border-[var(--rule)] bg-[var(--surface)] px-3 py-2 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            <span className="whitespace-nowrap">Engine · {unitLabel}</span>
            <div className="relative h-4">
              {ticks.map((tick, index) => (
                <span
                  key={tick.pct}
                  className={`absolute top-0 whitespace-nowrap ${
 index === 0
 ? "left-0"
 : index === ticks.length - 1
 ? "right-0"
 : "-translate-x-1/2"
 }`}
                  style={
                    index > 0 && index < ticks.length - 1
                      ? { left: `${tick.pct}%` }
                      : undefined
                  }
                >
                  {tick.label}
                </span>
              ))}
            </div>
          </div>

          {analysis.lanes.map((lane, laneIndex) => {
            const laneColor =
              LANE_COLORS[lane.lane.toUpperCase()] ??
              FALLBACK_COLORS[laneIndex % FALLBACK_COLORS.length];

            return (
              <div
                key={lane.lane}
                className="grid grid-cols-[9rem_minmax(0,1fr)] items-center border-t border-[var(--rule)] px-3 py-2.5 first:border-t-0"
              >
                <div className="pr-3 font-mono text-[12px] tabular-nums">
                  <div className="font-medium text-[var(--ink-strong)]">
                    {lane.lane}
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-[var(--ink-muted)]">
                    {lane.utilizationPct.toFixed(1)}% ·{" "}
                    {formatDuration(lane.busy, unit)}
                  </div>
                </div>

                <div className="relative h-9 rounded border border-[var(--rule)] bg-[var(--surface)]">
                  {ticks.slice(1, -1).map(tick => (
                    <span
                      key={tick.pct}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 border-l border-dashed border-[var(--rule)]"
                      style={{ left: `${tick.pct}%` }}
                    />
                  ))}

                  {lane.events.map((event, eventIndex) => {
                    const leftPct =
                      ((event.startUs - analysis.origin) / analysis.makespan) *
                      100;
                    const widthPct = Math.max(
                      0.8,
                      (event.durationUs / analysis.makespan) * 100
                    );
                    const flatIndex = flatEvents.indexOf(event);
                    const key = `${event.lane}-${event.name}-${flatIndex}`;
                    const isSelected = activeEvent === event;
                    const displayLabel = formatBarLabel(event.name, widthPct);

                    return (
                      <button
                        key={`${key}-${eventIndex}`}
                        type="button"
                        onMouseEnter={() => setActiveKey(key)}
                        onFocus={() => setActiveKey(key)}
                        onClick={() => setActiveKey(key)}
                        title={`${event.name} (${formatDuration(event.durationUs, unit)})`}
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: event.color ?? laneColor,
                        }}
                        className={`absolute bottom-1.5 top-1.5 flex items-center justify-center overflow-hidden rounded-[3px] border border-[var(--paper)] px-0.5 text-center font-sans text-[10px] font-medium leading-none tracking-[-0.02em] text-[var(--chart-bar-ink)] transition-opacity ${
 isSelected
 ? "z-10 opacity-100 ring-1 ring-[var(--ink-strong)] ring-offset-1 ring-offset-[var(--surface)]"
 : "opacity-90 hover:opacity-100"
 }`}
                      >
                        <span className="truncate">{displayLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected event inspector */}
      {activeEvent ? (
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[var(--rule)] pb-3 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-medium text-[var(--ink-strong)]">
              [{activeEvent.lane}] {activeEvent.name}
            </span>
            <span>
              {formatDuration(activeEvent.startUs - analysis.origin, unit)} →{" "}
              {formatDuration(
                activeEvent.startUs + activeEvent.durationUs - analysis.origin,
                unit
              )}
            </span>
            <span>
              dur {formatDuration(activeEvent.durationUs, unit)} (
              {((activeEvent.durationUs / analysis.makespan) * 100).toFixed(1)}
              %)
            </span>
          </div>
          {activeEvent.detail ? (
            <span className="text-[11.5px] text-[var(--ink-muted)]">
              {activeEvent.detail}
            </span>
          ) : null}
        </div>
      ) : null}

      {caption ? (
        <figcaption className={`mt-3 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function formatBarLabel(name: string, widthPct: number): string {
  const cleaned =
    widthPct < 14 ? name.replace(/\s*\([^)]*\)\s*$/, "") : name;
  if (widthPct < 4.5) {
    const parts = cleaned.trim().split(/\s+/);
    if (parts.length >= 2 && cleaned.length > 5) {
      return `${parts[0].slice(0, 2)} ${parts.slice(1).join(" ")}`;
    }
  }
  return cleaned;
}

function formatTickNumber(value: number): string {
  if (value === 0) {
    return "0";
  }
  if (value >= 100) {
    return value.toFixed(0);
  }
  if (value >= 10) {
    return value.toFixed(1).replace(/\.0$/, "");
  }
  return value.toFixed(2).replace(/\.00$/, "");
}

function formatDuration(value: number, unit: string): string {
  const unitLabel = unit === "us" ? "µs" : unit;
  if (value === 0) {
    return `0 ${unitLabel}`;
  }
  if (value >= 100) {
    return `${value.toFixed(0)} ${unitLabel}`;
  }
  if (value >= 10) {
    return `${value.toFixed(1)} ${unitLabel}`;
  }
  return `${value.toFixed(2)} ${unitLabel}`;
}
