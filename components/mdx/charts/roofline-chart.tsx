"use client";

import React, { useState } from "react";
import {
  mdxBreakoutClass,
  mdxEmptyStateClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

export type RooflineCeiling = {
  label: string;
  peakGflops: number;
  bandwidthGbps: number;
  color?: string;
  dashed?: boolean;
};

export type RooflineKernelPoint = {
  label: string;
  /** Arithmetic intensity in FLOPs / Byte. */
  intensity: number;
  /** Achieved throughput in GFLOP/s (or TFLOP/s when unit="TFLOP/s"). */
  gflops: number;
  /** Optional ceiling label to compare against; defaults to the first ceiling. */
  ceiling?: string;
  group?: string;
  color?: string;
  note?: string;
  labelPosition?: "right" | "left" | "top" | "bottom";
};

export type RooflineChartProps = {
  id?: string;
  title?: string;
  description?: string;
  caption?: string;
  ceilings: RooflineCeiling[];
  kernels: RooflineKernelPoint[];
  minIntensity?: number;
  maxIntensity?: number;
  minGflops?: number;
  maxGflops?: number;
  unit?: "GFLOP/s" | "TFLOP/s";
  height?: number;
  wide?: boolean;
};

export type BottleneckRegime = "memory-bound" | "compute-bound" | "ridge";

const CEILING_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
];
const KERNEL_COLORS = [
  "var(--chart-2)",
  "var(--chart-1)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function computeRidgePoint(
  peakGflops: number,
  bandwidthGbps: number
): number {
  if (
    !Number.isFinite(peakGflops) ||
    !Number.isFinite(bandwidthGbps) ||
    peakGflops <= 0 ||
    bandwidthGbps <= 0
  ) {
    return 0;
  }
  return peakGflops / bandwidthGbps;
}

export function computeRooflineBound(
  intensity: number,
  peakGflops: number,
  bandwidthGbps: number
): number {
  if (
    !Number.isFinite(intensity) ||
    !Number.isFinite(peakGflops) ||
    !Number.isFinite(bandwidthGbps) ||
    intensity <= 0 ||
    peakGflops <= 0 ||
    bandwidthGbps <= 0
  ) {
    return 0;
  }
  return Math.min(peakGflops, bandwidthGbps * intensity);
}

export function classifyKernelBottleneck(
  intensity: number,
  peakGflops: number,
  bandwidthGbps: number
): BottleneckRegime {
  const ridge = computeRidgePoint(peakGflops, bandwidthGbps);
  if (ridge <= 0 || !Number.isFinite(intensity) || intensity <= 0) {
    return "memory-bound";
  }
  const ratio = intensity / ridge;
  if (Math.abs(ratio - 1) <= 0.05) {
    return "ridge";
  }
  return intensity < ridge ? "memory-bound" : "compute-bound";
}

export function computeEfficiencyPercent(
  achievedGflops: number,
  intensity: number,
  peakGflops: number,
  bandwidthGbps: number
): number {
  const bound = computeRooflineBound(intensity, peakGflops, bandwidthGbps);
  if (bound <= 0 || !Number.isFinite(achievedGflops) || achievedGflops < 0) {
    return 0;
  }
  return (achievedGflops / bound) * 100;
}

export function RooflineChart({
  id,
  title,
  description,
  caption,
  ceilings,
  kernels,
  minIntensity,
  maxIntensity,
  minGflops,
  maxGflops,
  unit = "GFLOP/s",
  height = 380,
  wide = true,
}: RooflineChartProps) {
  const validCeilings = ceilings
    .filter(
      ceiling =>
        Number.isFinite(ceiling.peakGflops) &&
        ceiling.peakGflops > 0 &&
        Number.isFinite(ceiling.bandwidthGbps) &&
        ceiling.bandwidthGbps > 0
    )
    .map((ceiling, index) => ({
      ...ceiling,
      color: ceiling.color ?? CEILING_COLORS[index % CEILING_COLORS.length],
      ridge: computeRidgePoint(ceiling.peakGflops, ceiling.bandwidthGbps),
    }));

  const validKernels = kernels
    .filter(
      kernel =>
        Number.isFinite(kernel.intensity) &&
        kernel.intensity > 0 &&
        Number.isFinite(kernel.gflops) &&
        kernel.gflops > 0
    )
    .map((kernel, index) => {
      const targetCeiling =
        validCeilings.find(c => c.label === kernel.ceiling) ?? validCeilings[0];
      return {
        ...kernel,
        color:
          kernel.color ??
          (kernel.ceiling && targetCeiling
            ? targetCeiling.color
            : KERNEL_COLORS[index % KERNEL_COLORS.length]),
        targetCeiling,
      };
    });

  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  if (validCeilings.length === 0) {
    return (
      <div className={mdxEmptyStateClass}>
        Add at least one valid hardware ceiling (positive peakGflops and
        bandwidthGbps) to render a Roofline chart.
      </div>
    );
  }

  const allIntensities = [
    ...validCeilings.map(c => c.ridge),
    ...validKernels.map(k => k.intensity),
  ];
  const allPerf = [
    ...validCeilings.map(c => c.peakGflops),
    ...validKernels.map(k => k.gflops),
  ];

  const xDomain = buildLogDomain(allIntensities, minIntensity, maxIntensity, 0.25, 256);
  const yDomain = buildLogDomain(allPerf, minGflops, maxGflops, 1, 10000);

  const width = 920;
  const padding = { top: 28, right: 32, bottom: 62, left: 78 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const toX = (val: number) =>
    padding.left +
    ((Math.log10(val) - xDomain.minExp) / (xDomain.maxExp - xDomain.minExp)) *
      innerWidth;
  const toY = (val: number) =>
    padding.top +
    innerHeight -
    ((Math.log10(val) - yDomain.minExp) / (yDomain.maxExp - yDomain.minExp)) *
      innerHeight;

  const xTicks = buildLogTicks(xDomain.minExp, xDomain.maxExp);
  const yTicks = buildLogTicks(yDomain.minExp, yDomain.maxExp);
  const primaryCeiling = validCeilings[0];
  const activeKernel =
    validKernels.length > 0
      ? validKernels[Math.min(selectedIndex, validKernels.length - 1)]
      : null;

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

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--rule)] pt-3 font-mono text-[12px] text-[var(--ink-muted)]">
        {validCeilings.map(ceiling => (
          <div key={ceiling.label} className="inline-flex items-center gap-2">
            <span
              className="inline-block h-0.5 w-4"
              style={{
                backgroundColor: ceiling.color,
                borderTop: ceiling.dashed
                  ? `2px dashed ${ceiling.color}`
                  : undefined,
              }}
            />
            <span className="text-[var(--ink-strong)]">{ceiling.label}</span>
            <span className="tabular-nums">
              {formatCompact(ceiling.peakGflops)} {unit} ·{" "}
              {formatCompact(ceiling.bandwidthGbps)} GB/s (ridge{" "}
              {ceiling.ridge.toFixed(1)} FLOP/B)
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto border-y border-[var(--rule)] bg-[var(--paper)] py-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[600px]"
          role="img"
          aria-label={title || "Roofline performance model"}
        >
          {/* Log gridlines */}
          {yTicks.map(exp => {
            const val = 10 ** exp;
            const y = toY(val);
            return (
              <g key={`y-${exp}`}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  stroke="var(--rule)"
                  strokeDasharray="3 5"
                />
                <text
                  x={padding.left - 12}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="var(--ink-muted)"
                >
                  {formatCompact(val)}
                </text>
              </g>
            );
          })}

          {xTicks.map(exp => {
            const val = 10 ** exp;
            const x = toX(val);
            return (
              <g key={`x-${exp}`}>
                <line
                  x1={x}
                  x2={x}
                  y1={padding.top}
                  y2={height - padding.bottom}
                  stroke="var(--rule)"
                  strokeOpacity="0.65"
                  strokeDasharray="3 5"
                />
                <text
                  x={x}
                  y={height - padding.bottom + 20}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="var(--ink-muted)"
                >
                  {formatCompact(val)}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={padding.left}
            x2={width - padding.right}
            y1={height - padding.bottom}
            y2={height - padding.bottom}
            stroke="var(--rule)"
          />
          <line
            x1={padding.left}
            x2={padding.left}
            y1={padding.top}
            y2={height - padding.bottom}
            stroke="var(--rule)"
          />

          {/* Primary ridge guide + regime annotations */}
          {primaryCeiling.ridge >= 10 ** xDomain.minExp &&
          primaryCeiling.ridge <= 10 ** xDomain.maxExp ? (
            <g>
              <line
                x1={toX(primaryCeiling.ridge)}
                x2={toX(primaryCeiling.ridge)}
                y1={toY(primaryCeiling.peakGflops)}
                y2={height - padding.bottom}
                stroke="var(--ink-subtle)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={padding.left + 10}
                y={padding.top + 16}
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="var(--ink-subtle)"
              >
                Memory-bound
              </text>
              <text
                x={width - padding.right - 8}
                y={padding.top + 16}
                textAnchor="end"
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="var(--ink-subtle)"
              >
                Compute-bound
              </text>
            </g>
          ) : null}

          {/* Roofline curves */}
          {validCeilings.map(ceiling => {
            const xMin = 10 ** xDomain.minExp;
            const xMax = 10 ** xDomain.maxExp;
            const samplePoints = buildRoofPoints(
              xMin,
              xMax,
              ceiling.peakGflops,
              ceiling.bandwidthGbps,
              10 ** yDomain.minExp
            );
            const pathData = samplePoints
              .map(
                (pt, i) =>
                  `${i === 0 ? "M" : "L"} ${toX(pt.x).toFixed(2)} ${toY(pt.y).toFixed(2)}`
              )
              .join(" ");

            return (
              <path
                key={ceiling.label}
                d={pathData}
                fill="none"
                stroke={ceiling.color}
                strokeWidth={ceiling === primaryCeiling ? 2.2 : 1.6}
                strokeDasharray={ceiling.dashed ? "6 4" : undefined}
              />
            );
          })}

          {/* Active kernel headroom guide */}
          {activeKernel && activeKernel.targetCeiling ? (
            <line
              x1={toX(activeKernel.intensity)}
              x2={toX(activeKernel.intensity)}
              y1={toY(activeKernel.gflops)}
              y2={toY(
                computeRooflineBound(
                  activeKernel.intensity,
                  activeKernel.targetCeiling.peakGflops,
                  activeKernel.targetCeiling.bandwidthGbps
                )
              )}
              stroke={activeKernel.color}
              strokeWidth="1.25"
              strokeDasharray="2 3"
              strokeOpacity="0.8"
            />
          ) : null}

          {/* Kernel data points */}
          {validKernels.map((kernel, index) => {
            const cx = toX(kernel.intensity);
            const cy = toY(kernel.gflops);
            const isSelected = activeKernel?.label === kernel.label;

            return (
              <circle
                key={`dot-${kernel.label}-${index}`}
                cx={cx}
                cy={cy}
                r={isSelected ? 6.5 : 5}
                fill={kernel.color}
                stroke="var(--paper)"
                strokeWidth="2"
                className="cursor-pointer"
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={() => setSelectedIndex(index)}
              />
            );
          })}

          {/* Kernel labels rendered above dots and roof lines */}
          {validKernels.map((kernel, index) => {
            const cx = toX(kernel.intensity);
            const cy = toY(kernel.gflops);
            const isSelected = activeKernel?.label === kernel.label;
            const position =
              kernel.labelPosition ??
              (cx > width - padding.right - 130 ? "left" : "right");
            const labelAnchor =
              position === "left"
                ? "end"
                : position === "right"
                  ? "start"
                  : "middle";
            const labelX =
              position === "left"
                ? cx - 10
                : position === "right"
                  ? cx + 10
                  : cx;
            const labelY =
              position === "top"
                ? cy - 11
                : position === "bottom"
                  ? cy + 16
                  : cy + 3.5;

            return (
              <text
                key={`label-${kernel.label}-${index}`}
                x={labelX}
                y={labelY}
                textAnchor={labelAnchor}
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={isSelected ? "500" : "400"}
                fill={isSelected ? "var(--ink-strong)" : "var(--ink-muted)"}
                stroke="var(--paper)"
                strokeWidth="4.5"
                strokeLinejoin="round"
                paintOrder="stroke"
                className="cursor-pointer select-none"
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={() => setSelectedIndex(index)}
              >
                {kernel.label}
              </text>
            );
          })}

          {/* Axis labels */}
          <text
            x={padding.left + innerWidth / 2}
            y={height - 14}
            textAnchor="middle"
            fontSize="11.5"
            fontFamily="Inter, sans-serif"
            fill="var(--ink-muted)"
          >
            Arithmetic Intensity (FLOPs / Byte)
          </text>
          <text
            x={20}
            y={padding.top + innerHeight / 2}
            textAnchor="middle"
            fontSize="11.5"
            fontFamily="Inter, sans-serif"
            fill="var(--ink-muted)"
            transform={`rotate(-90 20 ${padding.top + innerHeight / 2})`}
          >
            Performance ({unit})
          </text>
        </svg>
      </div>

      {/* Interactive kernel inspector */}
      {activeKernel && activeKernel.targetCeiling ? (
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-[var(--rule)] pb-3 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-medium text-[var(--ink-strong)]">
              {activeKernel.label}
            </span>
            <span>AI {activeKernel.intensity.toFixed(2)} FLOP/B</span>
            <span>
              {formatCompact(activeKernel.gflops)} {unit}
            </span>
            <span>
              {computeEfficiencyPercent(
                activeKernel.gflops,
                activeKernel.intensity,
                activeKernel.targetCeiling.peakGflops,
                activeKernel.targetCeiling.bandwidthGbps
              ).toFixed(1)}
              % of {activeKernel.targetCeiling.label} roof
            </span>
            <span className="text-[var(--ink-strong)]">
              {classifyKernelBottleneck(
                activeKernel.intensity,
                activeKernel.targetCeiling.peakGflops,
                activeKernel.targetCeiling.bandwidthGbps
              )}
            </span>
          </div>
          {activeKernel.note ? (
            <span className="font-sans text-[12.5px] text-[var(--ink-muted)]">
              {activeKernel.note}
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

function buildLogDomain(
  values: number[],
  explicitMin: number | undefined,
  explicitMax: number | undefined,
  fallbackMin: number,
  fallbackMax: number
) {
  const positive = values.filter(v => Number.isFinite(v) && v > 0);
  const rawMin =
    explicitMin && explicitMin > 0
      ? explicitMin
      : positive.length
        ? Math.min(...positive) * 0.5
        : fallbackMin;
  const rawMax =
    explicitMax && explicitMax > 0
      ? explicitMax
      : positive.length
        ? Math.max(...positive) * 1.8
        : fallbackMax;

  const minExp = Math.floor(Math.log10(rawMin));
  const maxExp = Math.max(minExp + 1, Math.ceil(Math.log10(rawMax)));
  return { minExp, maxExp };
}

function buildLogTicks(minExp: number, maxExp: number): number[] {
  const ticks: number[] = [];
  for (let exp = minExp; exp <= maxExp; exp += 1) {
    ticks.push(exp);
  }
  return ticks;
}

function buildRoofPoints(
  xMin: number,
  xMax: number,
  peakGflops: number,
  bandwidthGbps: number,
  yMin: number
) {
  const ridge = computeRidgePoint(peakGflops, bandwidthGbps);
  const xStart = Math.max(xMin, yMin / bandwidthGbps);
  const points: Array<{ x: number; y: number }> = [];

  if (xStart < ridge && xStart <= xMax) {
    points.push({ x: xStart, y: Math.min(peakGflops, bandwidthGbps * xStart) });
  }
  if (ridge >= xMin && ridge <= xMax) {
    points.push({ x: ridge, y: peakGflops });
  }
  if (xMax >= xStart) {
    points.push({ x: xMax, y: Math.min(peakGflops, bandwidthGbps * xMax) });
  }

  return points;
}

function formatCompact(value: number): string {
  if (value >= 1_000_000) {
    return `${trimTrailingZeros((value / 1_000_000).toFixed(1))}M`;
  }
  if (value >= 1_000) {
    return `${trimTrailingZeros((value / 1_000).toFixed(1))}k`;
  }
  if (value >= 10) {
    return trimTrailingZeros(value.toFixed(1));
  }
  if (value >= 1) {
    return trimTrailingZeros(value.toFixed(2));
  }
  return trimTrailingZeros(value.toFixed(3));
}

function trimTrailingZeros(text: string): string {
  return text.replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
}
