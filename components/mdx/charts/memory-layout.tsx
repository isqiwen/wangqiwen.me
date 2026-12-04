"use client";

import React, { useMemo, useState } from "react";
import {
  mdxBreakoutClass,
  mdxEmptyStateClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

export type MemoryBlock = {
  name: string;
  /** Starting byte offset within the address space (non-negative). */
  offsetBytes: number;
  /** Block size in bytes (positive). */
  sizeBytes: number;
  /** Inclusive start step for 2D lifetime mode (e.g. graph op index). */
  startStep?: number;
  /** Exclusive end step for 2D lifetime mode (must be > startStep). */
  endStep?: number;
  /** Optional logical group / bank label (e.g. "Ping", "Pong", "KV", "Padding"). */
  bank?: string;
  color?: string;
  note?: string;
};

export type MemoryLayoutProps = {
  id?: string;
  title?: string;
  description?: string;
  caption?: string;
  blocks: MemoryBlock[];
  /** Total capacity of the memory arena in bytes (e.g. 2 * 1024 * 1024 for 2 MiB SRAM). */
  capacityBytes?: number;
  /** Hardware alignment granule in bytes (e.g. 64 for cache line, 256 for DMA burst). */
  alignmentBytes?: number;
  /** Optional X-axis labels for 2D lifetime mode. */
  stepLabels?: string[];
  height?: number;
  wide?: boolean;
};

export type NormalizedMemoryBlock = {
  index: number;
  name: string;
  offsetBytes: number;
  sizeBytes: number;
  endBytes: number;
  startStep: number | null;
  endStep: number | null;
  bank: string | null;
  color: string;
  note: string | null;
  aligned: boolean;
};

export type MemoryGap = {
  offsetBytes: number;
  sizeBytes: number;
  endBytes: number;
};

export type MemoryLayoutAnalysis = {
  mode: "2d-lifetime" | "1d-strip";
  blocks: NormalizedMemoryBlock[];
  totalAllocatedBytes: number;
  peakBytes: number;
  capacityBytes: number;
  utilizationPct: number;
  reuseFactor: number;
  savingsPct: number;
  stepStart: number;
  stepEnd: number;
  gaps: MemoryGap[];
  internalGapBytes: number;
  conflicts: Array<[number, number]>;
  misalignedCount: number;
  overflowCount: number;
};

const BLOCK_PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GiB`;
  }
  if (bytes >= 1024 * 1024) {
    const mib = bytes / (1024 * 1024);
    return Number.isInteger(mib) ? `${mib} MiB` : `${mib.toFixed(2)} MiB`;
  }
  if (bytes >= 1024) {
    const kib = bytes / 1024;
    return Number.isInteger(kib) ? `${kib} KiB` : `${kib.toFixed(1)} KiB`;
  }
  return `${Math.round(bytes)} B`;
}

export function formatHexOffset(bytes: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(bytes) ? bytes : 0));
  return `0x${safe.toString(16).toUpperCase().padStart(4, "0")}`;
}

export function detectMemoryConflicts(
  blocks: NormalizedMemoryBlock[]
): Array<[number, number]> {
  const conflicts: Array<[number, number]> = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const a = blocks[i];
    for (let j = i + 1; j < blocks.length; j += 1) {
      const b = blocks[j];
      const byteOverlap =
        a.offsetBytes < b.endBytes && b.offsetBytes < a.endBytes;
      if (!byteOverlap) continue;

      const hasSteps =
        a.startStep !== null &&
        a.endStep !== null &&
        b.startStep !== null &&
        b.endStep !== null;

      if (!hasSteps) {
        conflicts.push([a.index, b.index]);
        continue;
      }

      const timeOverlap = a.startStep! < b.endStep! && b.startStep! < a.endStep!;
      if (timeOverlap) {
        conflicts.push([a.index, b.index]);
      }
    }
  }
  return conflicts;
}

export function analyzeMemoryLayout(
  blocks: MemoryBlock[],
  options: { capacityBytes?: number; alignmentBytes?: number } = {}
): MemoryLayoutAnalysis {
  const alignment =
    options.alignmentBytes && options.alignmentBytes > 0
      ? options.alignmentBytes
      : null;

  const validRaw = blocks.filter(
    block =>
      Number.isFinite(block.offsetBytes) &&
      block.offsetBytes >= 0 &&
      Number.isFinite(block.sizeBytes) &&
      block.sizeBytes > 0
  );

  const hasLifetime = validRaw.some(
    block =>
      typeof block.startStep === "number" &&
      typeof block.endStep === "number" &&
      Number.isFinite(block.startStep) &&
      Number.isFinite(block.endStep) &&
      block.endStep > block.startStep
  );

  const bankColorMap = new Map<string, string>();
  const normalized: NormalizedMemoryBlock[] = validRaw.map((block, index) => {
    let resolvedColor = block.color;
    if (!resolvedColor) {
      if (block.bank) {
        const existing = bankColorMap.get(block.bank);
        if (existing) {
          resolvedColor = existing;
        } else {
          resolvedColor =
            BLOCK_PALETTE[bankColorMap.size % BLOCK_PALETTE.length];
          bankColorMap.set(block.bank, resolvedColor);
        }
      } else {
        resolvedColor = BLOCK_PALETTE[index % BLOCK_PALETTE.length];
      }
    }

    const startStep =
      hasLifetime &&
      typeof block.startStep === "number" &&
      Number.isFinite(block.startStep)
        ? block.startStep
        : null;
    const endStep =
      hasLifetime &&
      typeof block.endStep === "number" &&
      Number.isFinite(block.endStep)
        ? block.endStep
        : null;

    const aligned = alignment ? block.offsetBytes % alignment === 0 : true;

    return {
      index,
      name: block.name,
      offsetBytes: block.offsetBytes,
      sizeBytes: block.sizeBytes,
      endBytes: block.offsetBytes + block.sizeBytes,
      startStep,
      endStep,
      bank: block.bank?.trim() || null,
      color: resolvedColor,
      note: block.note?.trim() || null,
      aligned,
    };
  });

  const totalAllocatedBytes = normalized.reduce(
    (sum, block) => sum + block.sizeBytes,
    0
  );
  const peakBytes = normalized.reduce(
    (max, block) => Math.max(max, block.endBytes),
    0
  );
  const capacityBytes =
    options.capacityBytes && options.capacityBytes > 0
      ? options.capacityBytes
      : peakBytes;

  const stepStart = hasLifetime
    ? Math.min(
        ...normalized
          .map(b => b.startStep)
          .filter((v): v is number => v !== null)
      )
    : 0;
  const stepEnd = hasLifetime
    ? Math.max(
        ...normalized.map(b => b.endStep).filter((v): v is number => v !== null)
      )
    : 1;

  // Compute internal gaps in 1D strip mode
  const gaps: MemoryGap[] = [];
  let internalGapBytes = 0;
  if (!hasLifetime && normalized.length > 0) {
    const sorted = [...normalized].sort(
      (a, b) => a.offsetBytes - b.offsetBytes || a.endBytes - b.endBytes
    );
    let cursor = 0;
    for (const block of sorted) {
      if (block.offsetBytes > cursor) {
        const gapSize = block.offsetBytes - cursor;
        gaps.push({
          offsetBytes: cursor,
          sizeBytes: gapSize,
          endBytes: block.offsetBytes,
        });
        internalGapBytes += gapSize;
      }
      cursor = Math.max(cursor, block.endBytes);
    }
    if (capacityBytes > cursor) {
      gaps.push({
        offsetBytes: cursor,
        sizeBytes: capacityBytes - cursor,
        endBytes: capacityBytes,
      });
    }
  }

  const conflicts = detectMemoryConflicts(normalized);
  const misalignedCount = normalized.filter(block => !block.aligned).length;
  const overflowCount = normalized.filter(
    block => capacityBytes > 0 && block.endBytes > capacityBytes
  ).length;

  const uniqueUsed1D = hasLifetime
    ? peakBytes
    : Math.max(0, peakBytes - internalGapBytes);
  const utilizationPct =
    capacityBytes > 0 ? (uniqueUsed1D / capacityBytes) * 100 : 0;
  const reuseFactor =
    peakBytes > 0 ? totalAllocatedBytes / peakBytes : 1;
  const savingsPct =
    totalAllocatedBytes > 0
      ? Math.max(0, (1 - peakBytes / totalAllocatedBytes) * 100)
      : 0;

  return {
    mode: hasLifetime ? "2d-lifetime" : "1d-strip",
    blocks: normalized,
    totalAllocatedBytes,
    peakBytes,
    capacityBytes,
    utilizationPct,
    reuseFactor,
    savingsPct,
    stepStart,
    stepEnd: Math.max(stepEnd, stepStart + 1),
    gaps,
    internalGapBytes,
    conflicts,
    misalignedCount,
    overflowCount,
  };
}

export function MemoryLayout({
  id,
  title,
  description,
  caption,
  blocks,
  capacityBytes,
  alignmentBytes,
  stepLabels,
  height = 300,
  wide = true,
}: MemoryLayoutProps) {
  const analysis = useMemo(
    () => analyzeMemoryLayout(blocks, { capacityBytes, alignmentBytes }),
    [blocks, capacityBytes, alignmentBytes]
  );

  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  if (analysis.blocks.length === 0) {
    return (
      <div className={mdxEmptyStateClass}>
        Add at least one memory block with positive sizeBytes to render a memory
        layout.
      </div>
    );
  }

  const activeBlock =
    analysis.blocks[
      Math.min(Math.max(0, selectedIndex), analysis.blocks.length - 1)
    ] ?? analysis.blocks[0];

  const conflictSet = new Set<number>();
  for (const [a, b] of analysis.conflicts) {
    conflictSet.add(a);
    conflictSet.add(b);
  }

  const maxYBytes = Math.max(analysis.capacityBytes, analysis.peakBytes, 1);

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

      {/* Summary KPI strip */}
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--rule)] py-3 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
        <span>
          Peak{" "}
          <strong className="font-medium text-[var(--ink-strong)]">
            {formatByteSize(analysis.peakBytes)}
          </strong>
        </span>
        {capacityBytes && capacityBytes > 0 ? (
          <span>
            Capacity{" "}
            <strong className="font-medium text-[var(--ink-strong)]">
              {formatByteSize(capacityBytes)}
            </strong>{" "}
            ({analysis.utilizationPct.toFixed(1)}%)
          </span>
        ) : null}
        {analysis.mode === "2d-lifetime" ? (
          <span>
            Reuse{" "}
            <strong className="font-medium text-[var(--ink-strong)]">
              {analysis.reuseFactor.toFixed(2)}×
            </strong>{" "}
            (−{analysis.savingsPct.toFixed(1)}% vs. naive{" "}
            {formatByteSize(analysis.totalAllocatedBytes)})
          </span>
        ) : (
          <span>
            Internal gaps{" "}
            <strong className="font-medium text-[var(--ink-strong)]">
              {formatByteSize(analysis.internalGapBytes)}
            </strong>
          </span>
        )}
        {alignmentBytes ? (
          <span>
            Align{" "}
            <strong
              className={`font-medium ${
                analysis.misalignedCount > 0
                  ? "text-[var(--chart-down)]"
                  : "text-[var(--ink-strong)]"
              }`}
            >
              {formatByteSize(alignmentBytes)}
              {analysis.misalignedCount > 0
                ? ` (${analysis.misalignedCount} unaligned)`
                : " ok"}
            </strong>
          </span>
        ) : null}
        {analysis.conflicts.length > 0 ? (
          <span className="font-medium text-[var(--chart-down)]">
            {analysis.conflicts.length} overlap conflict
            {analysis.conflicts.length > 1 ? "s" : ""}
          </span>
        ) : null}
      </div>

      {/* Main SVG visualization */}
      <div className="border-y border-[var(--rule)] py-5">
        {analysis.mode === "2d-lifetime" ? (
          <Lifetime2DChart
            analysis={analysis}
            maxYBytes={maxYBytes}
            capacityBytes={capacityBytes}
            stepLabels={stepLabels}
            height={height}
            selectedIndex={activeBlock.index}
            conflictSet={conflictSet}
            onSelect={setSelectedIndex}
          />
        ) : (
          <LinearStripChart
            analysis={analysis}
            maxBytes={maxYBytes}
            alignmentBytes={alignmentBytes}
            selectedIndex={activeBlock.index}
            conflictSet={conflictSet}
            onSelect={setSelectedIndex}
          />
        )}

        {/* Active block inspector */}
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-[var(--rule)] pt-3.5 text-[13px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px]"
              style={{ backgroundColor: activeBlock.color }}
            />
            <span className="font-medium text-[var(--ink-strong)]">
              {activeBlock.name}
            </span>
            {activeBlock.bank ? (
              <span className="rounded-sm bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                {activeBlock.bank}
              </span>
            ) : null}
            {!activeBlock.aligned ? (
              <span className="font-mono text-[11px] font-medium text-[var(--chart-down)]">
                UNALIGNED
              </span>
            ) : null}
            {conflictSet.has(activeBlock.index) ? (
              <span className="font-mono text-[11px] font-medium text-[var(--chart-down)]">
                OVERLAP
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
            <span>
              Addr{" "}
              <strong className="font-medium text-[var(--ink-strong)]">
                {formatHexOffset(activeBlock.offsetBytes)}–
                {formatHexOffset(activeBlock.endBytes)}
              </strong>
            </span>
            <span>
              Size{" "}
              <strong className="font-medium text-[var(--ink-strong)]">
                {formatByteSize(activeBlock.sizeBytes)}
              </strong>
            </span>
            {activeBlock.startStep !== null && activeBlock.endStep !== null ? (
              <span>
                Steps{" "}
                <strong className="font-medium text-[var(--ink-strong)]">
                  [{activeBlock.startStep}, {activeBlock.endStep})
                </strong>
              </span>
            ) : null}
          </div>
        </div>

        {activeBlock.note ? (
          <p className="mt-2 text-[13px] leading-[1.55] text-[var(--ink-muted)]">
            {activeBlock.note}
          </p>
        ) : null}
      </div>

      {caption ? (
        <figcaption className={`mt-3.5 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Lifetime2DChart({
  analysis,
  maxYBytes,
  capacityBytes,
  stepLabels,
  height,
  selectedIndex,
  conflictSet,
  onSelect,
}: {
  analysis: MemoryLayoutAnalysis;
  maxYBytes: number;
  capacityBytes?: number;
  stepLabels?: string[];
  height: number;
  selectedIndex: number;
  conflictSet: Set<number>;
  onSelect: (index: number) => void;
}) {
  const width = 760;
  const pad = { top: 20, right: 20, bottom: 42, left: 78 };
  const innerW = width - pad.left - pad.right;
  const innerH = Math.max(180, height - pad.top - pad.bottom);
  const stepSpan = Math.max(1, analysis.stepEnd - analysis.stepStart);

  const xOf = (step: number) =>
    pad.left + ((step - analysis.stepStart) / stepSpan) * innerW;
  const yOf = (bytes: number) =>
    pad.top + innerH - (bytes / maxYBytes) * innerH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(frac => frac * maxYBytes);
  const stepCount = Math.min(stepSpan, 24);
  const xTicks = Array.from(
    { length: stepCount + 1 },
    (_, i) => analysis.stepStart + (i * stepSpan) / stepCount
  );

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[560px]"
        role="img"
        aria-label="2D memory offset versus lifetime layout"
      >
        {/* Horizontal byte gridlines */}
        {yTicks.map((bytes, idx) => {
          const y = yOf(bytes);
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
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--ink-muted)"
                className="font-mono tabular-nums"
              >
                {formatByteSize(bytes)}
              </text>
            </g>
          );
        })}

        {/* Vertical step lines */}
        {xTicks.map((step, idx) => {
          const x = xOf(step);
          const intStep = Math.round(step);
          const customLabel =
            stepLabels && intStep < stepLabels.length && idx < stepCount
              ? stepLabels[intStep]
              : null;

          return (
            <g key={`x-${idx}`}>
              <line
                x1={x}
                x2={x}
                y1={pad.top}
                y2={pad.top + innerH}
                stroke="var(--rule)"
                strokeWidth={idx === 0 ? 1 : 0.6}
                strokeDasharray={idx === 0 ? undefined : "2 4"}
              />
              {customLabel ? (
                <text
                  x={x + innerW / stepCount / 2}
                  y={pad.top + innerH + 18}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--ink-muted)"
                  className="font-mono"
                >
                  {customLabel}
                </text>
              ) : stepLabels && stepLabels.length > 0 ? null : (
                <text
                  x={x}
                  y={pad.top + innerH + 18}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--ink-muted)"
                  className="font-mono tabular-nums"
                >
                  {Number.isInteger(step) ? step : step.toFixed(1)}
                </text>
              )}
            </g>
          );
        })}

        {/* Capacity ceiling line */}
        {capacityBytes && capacityBytes > 0 ? (
          <g>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={yOf(capacityBytes)}
              y2={yOf(capacityBytes)}
              stroke="var(--chart-2)"
              strokeWidth={1.25}
              strokeDasharray="6 4"
            />
            <text
              x={width - pad.right}
              y={yOf(capacityBytes) - 6}
              textAnchor="end"
              fontSize="10.5"
              fill="var(--chart-2)"
              className="font-mono"
            >
              Capacity {formatByteSize(capacityBytes)}
            </text>
          </g>
        ) : null}

        {/* Memory allocation rectangles */}
        {analysis.blocks.map(block => {
          const x1 = xOf(block.startStep ?? analysis.stepStart);
          const x2 = xOf(block.endStep ?? analysis.stepEnd);
          const yTop = yOf(block.endBytes);
          const yBot = yOf(block.offsetBytes);
          const rectW = Math.max(4, x2 - x1 - 2);
          const rectH = Math.max(4, yBot - yTop - 2);
          const isSelected = block.index === selectedIndex;
          const hasConflict = conflictSet.has(block.index);

          return (
            <g
              key={`${block.name}-${block.index}`}
              className="cursor-pointer"
              onClick={() => onSelect(block.index)}
              onMouseEnter={() => onSelect(block.index)}
            >
              <rect
                x={x1 + 1}
                y={yTop + 1}
                width={rectW}
                height={rectH}
                rx={2.5}
                fill={block.color}
                fillOpacity={isSelected ? 0.92 : 0.72}
                stroke={
                  hasConflict
                    ? "var(--chart-down)"
                    : isSelected
                      ? "var(--ink-strong)"
                      : "var(--paper)"
                }
                strokeWidth={hasConflict || isSelected ? 1.5 : 0.75}
              />
              {rectW >= 46 && rectH >= 16 ? (
                <text
                  x={x1 + 1 + rectW / 2}
                  y={yTop + 1 + rectH / 2 + 3.5}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="500"
                  fill="var(--chart-bar-ink)"
                  className="pointer-events-none font-mono"
                >
                  {rectW >= 90
                    ? `${block.name} (${formatByteSize(block.sizeBytes)})`
                    : block.name}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={pad.left + innerW / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="11"
          fill="var(--ink-subtle)"
          className="font-mono"
        >
          Execution Lifetime (Steps)
        </text>
      </svg>
    </div>
  );
}

function LinearStripChart({
  analysis,
  maxBytes,
  alignmentBytes,
  selectedIndex,
  conflictSet,
  onSelect,
}: {
  analysis: MemoryLayoutAnalysis;
  maxBytes: number;
  alignmentBytes?: number;
  selectedIndex: number;
  conflictSet: Set<number>;
  onSelect: (index: number) => void;
}) {
  const width = 760;
  const height = 112;
  const pad = { top: 24, right: 16, bottom: 32, left: 16 };
  const innerW = width - pad.left - pad.right;
  const barH = 44;

  const xOf = (bytes: number) => pad.left + (bytes / maxBytes) * innerW;

  const alignmentLines: number[] = [];
  if (alignmentBytes && alignmentBytes > 0) {
    const count = Math.floor(maxBytes / alignmentBytes);
    if (count > 0 && count <= 32) {
      for (let i = 1; i <= count; i += 1) {
        alignmentLines.push(i * alignmentBytes);
      }
    }
  }

  const rulerTicks = [0, 0.25, 0.5, 0.75, 1].map(f => f * maxBytes);

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[540px]"
        role="img"
        aria-label="Linear byte-offset memory layout"
      >
        <defs>
          <pattern
            id="memory-gap-hatch"
            width="6"
            height="6"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="var(--rule)"
              strokeWidth="1.5"
            />
          </pattern>
        </defs>

        {/* Arena background */}
        <rect
          x={pad.left}
          y={pad.top}
          width={innerW}
          height={barH}
          rx={3}
          fill="var(--surface)"
          stroke="var(--rule)"
          strokeWidth={1}
        />

        {/* Gaps / padding regions */}
        {analysis.gaps.map((gap, idx) => {
          const x1 = xOf(gap.offsetBytes);
          const x2 = xOf(gap.endBytes);
          const w = Math.max(1, x2 - x1);
          return (
            <rect
              key={`gap-${idx}`}
              x={x1}
              y={pad.top}
              width={w}
              height={barH}
              fill="url(#memory-gap-hatch)"
            />
          );
        })}

        {/* Blocks */}
        {analysis.blocks.map(block => {
          const x1 = xOf(block.offsetBytes);
          const x2 = xOf(block.endBytes);
          const w = Math.max(3, x2 - x1 - 1);
          const isSelected = block.index === selectedIndex;
          const hasConflict = conflictSet.has(block.index);

          return (
            <g
              key={`${block.name}-${block.index}`}
              className="cursor-pointer"
              onClick={() => onSelect(block.index)}
              onMouseEnter={() => onSelect(block.index)}
            >
              <rect
                x={x1 + 0.5}
                y={pad.top + 1}
                width={w}
                height={barH - 2}
                rx={2}
                fill={block.color}
                fillOpacity={isSelected ? 0.94 : 0.78}
                stroke={
                  hasConflict
                    ? "var(--chart-down)"
                    : isSelected
                      ? "var(--ink-strong)"
                      : "var(--paper)"
                }
                strokeWidth={hasConflict || isSelected ? 1.5 : 0.75}
              />
              {w >= 44 ? (
                <text
                  x={x1 + w / 2}
                  y={pad.top + barH / 2 + 4}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="500"
                  fill="var(--chart-bar-ink)"
                  className="pointer-events-none font-mono"
                >
                  {w >= 96
                    ? `${block.name} · ${formatByteSize(block.sizeBytes)}`
                    : block.name}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Alignment boundary ticks */}
        {alignmentLines.map(bytes => {
          const x = xOf(bytes);
          return (
            <line
              key={`align-${bytes}`}
              x1={x}
              x2={x}
              y1={pad.top - 5}
              y2={pad.top + barH + 5}
              stroke="var(--ink-subtle)"
              strokeWidth={0.75}
              strokeDasharray="2 3"
              className="pointer-events-none"
            />
          );
        })}

        {/* Ruler ticks */}
        {rulerTicks.map((bytes, idx) => {
          const x = xOf(bytes);
          const anchor =
            idx === 0
              ? "start"
              : idx === rulerTicks.length - 1
                ? "end"
                : "middle";
          return (
            <g key={`ruler-${idx}`}>
              <line
                x1={x}
                x2={x}
                y1={pad.top + barH}
                y2={pad.top + barH + 5}
                stroke="var(--ink-subtle)"
                strokeWidth={1}
              />
              <text
                x={x}
                y={pad.top + barH + 20}
                textAnchor={anchor}
                fontSize="10.5"
                fill="var(--ink-muted)"
                className="font-mono tabular-nums"
              >
                {formatByteSize(bytes)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
