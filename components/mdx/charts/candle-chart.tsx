"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type {
  CandlestickData,
  HistogramData,
  LineData,
  SeriesMarker,
  Time,
  UTCTimestamp,
} from "lightweight-charts";
import {
  mdxBreakoutClass,
  mdxEmptyStateClass,
  mdxMutedTextClass,
  mdxPanelClass,
  mdxProseColumnClass,
} from "../surface";

export type CandleBar = {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};

export type CandleOverlayPoint = {
  time: string | number;
  value: number;
};

export type CandleOverlay = {
  label: string;
  color?: string;
  lineWidth?: 1 | 2 | 3 | 4;
  data: CandleOverlayPoint[];
};

export type CandleMarker = {
  time: string | number;
  position: "aboveBar" | "belowBar" | "inBar";
  shape?: "arrowUp" | "arrowDown" | "circle" | "square";
  color?: string;
  text?: string;
};

export type CandlePriceLine = {
  price: number;
  title?: string;
  color?: string;
  dashed?: boolean;
};

export type CandleChartProps = {
  id?: string;
  data: CandleBar[];
  title?: string;
  symbol?: string;
  caption?: string;
  height?: number;
  /** "us" = green up / red down (default); "cn" = red up / green down */
  colorScheme?: "us" | "cn";
  overlays?: CandleOverlay[];
  markers?: CandleMarker[];
  priceLines?: CandlePriceLine[];
  showVolume?: boolean;
  wide?: boolean;
};

type Palette = {
  background: string;
  text: string;
  grid: string;
  border: string;
  crosshair: string;
  up: string;
  down: string;
  upVolume: string;
  downVolume: string;
  overlays: string[];
};

const DEFAULT_OVERLAY_VARS = [
  "var(--chart-1)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-2)",
];

function toChartTime(value: string | number): Time {
  return (typeof value === "number" ? (value as UTCTimestamp) : value) as Time;
}

function readThemePalette(isDark: boolean, colorScheme: "us" | "cn"): Palette {
  const styles =
    typeof window !== "undefined"
      ? getComputedStyle(document.documentElement)
      : null;

  const readVar = (name: string, fallback: string) =>
    styles?.getPropertyValue(name).trim() || fallback;

  const background = readVar("--paper", isDark ? "#141413" : "#faf9f5");
  const text = readVar("--ink-muted", isDark ? "#a39f95" : "#5e5d59");

  const green = readVar("--chart-up", isDark ? "#7ec296" : "#2d5a3d");
  const red = readVar("--chart-down", isDark ? "#e58c8c" : "#9f2a2a");
  const greenVol = isDark
    ? "rgba(126, 194, 150, 0.24)"
    : "rgba(45, 90, 61, 0.20)";
  const redVol = isDark
    ? "rgba(229, 140, 140, 0.24)"
    : "rgba(159, 42, 42, 0.20)";
  const overlays = [
    readVar("--chart-1", isDark ? "#7cb0e6" : "#1e3a5f"),
    readVar("--chart-4", isDark ? "#e3b372" : "#8a4b08"),
    readVar("--chart-5", isDark ? "#b898d4" : "#5b3b6e"),
    readVar("--chart-2", isDark ? "#e08e67" : "#7c2d12"),
  ];

  const isCn = colorScheme === "cn";

  return {
    background,
    text,
    grid: isDark ? "rgba(250, 249, 245, 0.06)" : "rgba(20, 20, 19, 0.06)",
    border: isDark ? "rgba(250, 249, 245, 0.12)" : "rgba(20, 20, 19, 0.12)",
    crosshair: isDark ? "rgba(250, 249, 245, 0.35)" : "rgba(20, 20, 19, 0.30)",
    up: isCn ? red : green,
    down: isCn ? green : red,
    upVolume: isCn ? redVol : greenVol,
    downVolume: isCn ? greenVol : redVol,
    overlays,
  };
}

function isValidBar(bar: CandleBar): boolean {
  return (
    (typeof bar.time === "string" || Number.isFinite(bar.time)) &&
    Number.isFinite(bar.open) &&
    Number.isFinite(bar.high) &&
    Number.isFinite(bar.low) &&
    Number.isFinite(bar.close)
  );
}

function formatPrice(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) return value.toFixed(1);
  if (abs >= 1) return value.toFixed(2);
  return value.toFixed(4);
}

export function CandleChart({
  id,
  data,
  title,
  symbol,
  caption,
  height = 380,
  colorScheme = "us",
  overlays = [],
  markers = [],
  priceLines = [],
  showVolume = true,
  wide = true,
}: CandleChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDark, setIsDark] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<CandleBar | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validBars = useMemo(() => data.filter(isValidBar), [data]);
  const barByTime = useMemo(() => {
    const map = new Map<string, CandleBar>();
    for (const bar of validBars) {
      map.set(String(bar.time), bar);
    }
    return map;
  }, [validBars]);

  const hasVolume = useMemo(
    () =>
      showVolume &&
      validBars.some(bar => typeof bar.volume === "number" && Number.isFinite(bar.volume)),
    [showVolume, validBars]
  );

  useEffect(() => {
    const syncDark = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    syncDark();

    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || validBars.length === 0) {
      return;
    }

    let cancelled = false;
    let cleanupChart: (() => void) | null = null;

    async function mountChart() {
      try {
        const {
          CandlestickSeries,
          ColorType,
          HistogramSeries,
          LineSeries,
          LineStyle,
          createChart,
          createSeriesMarkers,
        } = await import("lightweight-charts");

        if (cancelled || !container) {
          return;
        }

        const palette = readThemePalette(isDark, colorScheme);
        const chart = createChart(container, {
          width: container.clientWidth || 640,
          height,
          layout: {
            background: { type: ColorType.Solid, color: palette.background },
            textColor: palette.text,
            fontFamily:
              '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: 11,
            attributionLogo: false,
          },
          localization: {
            locale: "en-US",
          },
          grid: {
            vertLines: { color: palette.grid },
            horzLines: { color: palette.grid },
          },
          crosshair: {
            vertLine: {
              color: palette.crosshair,
              style: LineStyle.Dashed,
              labelBackgroundColor: isDark ? "#242320" : "#141413",
            },
            horzLine: {
              color: palette.crosshair,
              style: LineStyle.Dashed,
              labelBackgroundColor: isDark ? "#242320" : "#141413",
            },
          },
          rightPriceScale: {
            borderColor: palette.border,
            scaleMargins: hasVolume
              ? { top: 0.08, bottom: 0.24 }
              : { top: 0.08, bottom: 0.08 },
          },
          timeScale: {
            borderColor: palette.border,
            timeVisible: true,
            secondsVisible: false,
          },
        });

        const candleSeries = chart.addSeries(CandlestickSeries, {
          upColor: palette.up,
          downColor: palette.down,
          borderVisible: false,
          wickUpColor: palette.up,
          wickDownColor: palette.down,
        });

        const candleData: CandlestickData<Time>[] = validBars.map(bar => ({
          time: toChartTime(bar.time),
          open: bar.open,
          high: bar.high,
          low: bar.low,
          close: bar.close,
        }));
        candleSeries.setData(candleData);

        if (hasVolume) {
          const volumeSeries = chart.addSeries(HistogramSeries, {
            priceFormat: { type: "volume" },
            priceScaleId: "",
            lastValueVisible: false,
            priceLineVisible: false,
          });
          volumeSeries.priceScale().applyOptions({
            scaleMargins: { top: 0.82, bottom: 0 },
          });
          const volumeData: HistogramData<Time>[] = validBars
            .filter(
              (bar): bar is CandleBar & { volume: number } =>
                typeof bar.volume === "number" && Number.isFinite(bar.volume)
            )
            .map(bar => ({
              time: toChartTime(bar.time),
              value: bar.volume,
              color:
                bar.close >= bar.open ? palette.upVolume : palette.downVolume,
            }));
          volumeSeries.setData(volumeData);
        }

        overlays.forEach((overlay, index) => {
          const points: LineData<Time>[] = overlay.data
            .filter(point => Number.isFinite(point.value))
            .map(point => ({
              time: toChartTime(point.time),
              value: point.value,
            }));
          if (points.length === 0) return;

          const lineSeries = chart.addSeries(LineSeries, {
            color:
              overlay.color ??
              palette.overlays[index % palette.overlays.length],
            lineWidth: overlay.lineWidth ?? 2,
            priceLineVisible: false,
            lastValueVisible: false,
          });
          lineSeries.setData(points);
        });

        if (markers.length > 0) {
          const seriesMarkers: SeriesMarker<Time>[] = markers.map(marker => ({
            time: toChartTime(marker.time),
            position: marker.position,
            shape: marker.shape ?? "circle",
            color:
              marker.color ??
              (marker.position === "belowBar" ? palette.up : palette.down),
            text: marker.text,
          }));
          createSeriesMarkers(candleSeries, seriesMarkers);
        }

        for (const line of priceLines) {
          if (!Number.isFinite(line.price)) continue;
          candleSeries.createPriceLine({
            price: line.price,
            title: line.title ?? "",
            color: line.color ?? palette.crosshair,
            lineWidth: 1,
            lineStyle:
              line.dashed === false ? LineStyle.Solid : LineStyle.Dashed,
            axisLabelVisible: true,
          });
        }

        chart.timeScale().fitContent();

        chart.subscribeCrosshairMove(param => {
          if (!param.time) {
            setHoveredBar(null);
            return;
          }
          const matched = barByTime.get(String(param.time)) ?? null;
          setHoveredBar(matched);
        });

        const resizeObserver = new ResizeObserver(entries => {
          const width = entries[0]?.contentRect.width;
          if (width && width > 0) {
            chart.applyOptions({ width: Math.floor(width) });
          }
        });
        resizeObserver.observe(container);

        setError(null);
        cleanupChart = () => {
          resizeObserver.disconnect();
          chart.remove();
        };
      } catch (cause) {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to render this candlestick chart."
          );
        }
      }
    }

    void mountChart();

    return () => {
      cancelled = true;
      cleanupChart?.();
    };
  }, [
    barByTime,
    colorScheme,
    hasVolume,
    height,
    isDark,
    markers,
    overlays,
    priceLines,
    validBars,
  ]);

  if (validBars.length === 0) {
    return (
      <div className={mdxEmptyStateClass}>
        Add OHLC bars to render the candlestick chart.
      </div>
    );
  }

  const activeBar = hoveredBar ?? validBars[validBars.length - 1];
  const changePct =
    activeBar && activeBar.open !== 0
      ? ((activeBar.close - activeBar.open) / activeBar.open) * 100
      : null;

  return (
    <figure
      id={id}
      data-reference-kind={id ? "chart" : undefined}
      className={`${mdxPanelClass} scroll-mt-40 font-sans ${wide ? mdxBreakoutClass : ""}`.trim()}
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          {symbol ? (
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-strong)]">
              {symbol}
            </span>
          ) : null}
          {title ? (
            <span className="text-sm font-medium text-[var(--ink-strong)]">
              {title}
            </span>
          ) : null}
          {overlays.length > 0 ? (
            <span className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)]">
              {overlays.map((overlay, index) => (
                <span
                  key={overlay.label}
                  className="inline-flex items-center gap-1.5"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-0.5 w-3 rounded-full"
                    style={{
                      backgroundColor:
                        overlay.color ??
                        DEFAULT_OVERLAY_VARS[
                          index % DEFAULT_OVERLAY_VARS.length
                        ],
                    }}
                  />
                  <span>{overlay.label}</span>
                </span>
              ))}
            </span>
          ) : null}
        </div>

        {activeBar ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            <span>{String(activeBar.time)}</span>
            <span>O {formatPrice(activeBar.open)}</span>
            <span>H {formatPrice(activeBar.high)}</span>
            <span>L {formatPrice(activeBar.low)}</span>
            <span className="text-[var(--ink-strong)]">
              C {formatPrice(activeBar.close)}
            </span>
            {changePct !== null ? (
              <span>
                {changePct >= 0 ? "+" : ""}
                {changePct.toFixed(2)}%
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {error ? (
        <div className={mdxEmptyStateClass}>{error}</div>
      ) : (
        <div
          ref={containerRef}
          className="w-full overflow-hidden rounded-md border border-[var(--rule)]"
          style={{ height }}
          role="img"
          aria-label={title || symbol || "Interactive candlestick chart"}
        />
      )}

      {caption ? (
        <figcaption className={`mt-3 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
