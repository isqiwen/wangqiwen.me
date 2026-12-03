import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  RooflineChart,
  classifyKernelBottleneck,
  computeEfficiencyPercent,
  computeRidgePoint,
  computeRooflineBound,
} from "@/components/mdx/charts/roofline-chart";
import {
  TimelineTrace,
  analyzeTimelineTrace,
  mergeIntervals,
  normalizeChromeTraceEvents,
} from "@/components/mdx/charts/timeline-trace";
import {
  ReconciliationTable,
  computeSlippageBps,
  resolveReconciliationStatus,
  summarizeReconciliation,
  type ReconciliationRow,
} from "@/components/mdx/academic/reconciliation-table";
import { validateContentQuality } from "@/utils/shared/content-quality";

test("RooflineChart math computes ridge point, ceiling bound, regime, and efficiency", () => {
  // SimNPU spec from hetero-runtime-lab: 16384 GFLOP/s peak, 512 GB/s HBM BW
  assert.equal(computeRidgePoint(16384, 512), 32);
  assert.equal(computeRooflineBound(8, 16384, 512), 4096);
  assert.equal(computeRooflineBound(64, 16384, 512), 16384);
  assert.equal(classifyKernelBottleneck(8, 16384, 512), "memory-bound");
  assert.equal(classifyKernelBottleneck(32, 16384, 512), "ridge");
  assert.equal(classifyKernelBottleneck(128, 16384, 512), "compute-bound");
  assert.equal(
    Number(computeEfficiencyPercent(2048, 8, 16384, 512).toFixed(1)),
    50.0
  );

  const html = renderToStaticMarkup(
    createElement(RooflineChart, {
      id: "fig-roofline",
      title: "SimNPU Roofline",
      ceilings: [{ label: "SimNPU", peakGflops: 16384, bandwidthGbps: 512 }],
      kernels: [
        { label: "Decode GEMV", intensity: 2, gflops: 820 },
        { label: "Prefill GEMM", intensity: 96, gflops: 12800 },
      ],
    })
  );
  assert.match(html, /id="fig-roofline"/);
  assert.match(html, /data-reference-kind="chart"/);
  assert.match(html, /SimNPU Roofline/);
  assert.match(html, /Decode GEMV/);
  assert.match(html, /Prefill GEMM/);
  assert.match(html, /Memory-bound/);
  assert.match(html, /Compute-bound/);

  const emptyHtml = renderToStaticMarkup(
    createElement(RooflineChart, { ceilings: [], kernels: [] })
  );
  assert.match(emptyHtml, /valid hardware ceiling/);
});

test("TimelineTrace merges intervals, parses Chrome Trace JSON, and computes DMA/CUBE overlap", () => {
  assert.equal(
    mergeIntervals([
      [0, 10],
      [5, 15],
      [20, 25],
    ]),
    20
  );

  const normalized = normalizeChromeTraceEvents([
    { name: "DMA_Tile0", cat: "DMA", ph: "X", ts: 100, dur: 40 },
    { name: "DMA_Tile1", cat: "DMA", ph: "X", ts: 140, dur: 40 },
    { name: "CUBE_Tile0", cat: "CUBE", ph: "X", ts: 140, dur: 60 },
    { name: "Ignored_Metadata", cat: "META", ph: "M", ts: 100 },
  ]);
  assert.equal(normalized.length, 3);

  const analysis = analyzeTimelineTrace(normalized);
  assert.equal(analysis.origin, 100);
  assert.equal(analysis.makespan, 100);
  assert.equal(analysis.totalEvents, 3);
  assert.ok(analysis.overlap);
  assert.equal(analysis.overlap.laneA, "DMA");
  assert.equal(analysis.overlap.laneB, "CUBE");
  assert.equal(analysis.overlap.duration, 40);
  assert.equal(Number(analysis.overlap.ratioPct.toFixed(1)), 66.7);

  const html = renderToStaticMarkup(
    createElement(TimelineTrace, {
      id: "fig-trace",
      title: "Double-Buffered GEMM Trace",
      traceEvents: [
        { name: "DMA_Tile0", cat: "DMA", ph: "X", ts: 100, dur: 40 },
        { name: "DMA_Tile1", cat: "DMA", ph: "X", ts: 140, dur: 40 },
        { name: "CUBE_Tile0", cat: "CUBE", ph: "X", ts: 140, dur: 60 },
      ],
    })
  );
  assert.match(html, /id="fig-trace"/);
  assert.match(html, /data-reference-kind="chart"/);
  assert.match(html, /DMA ↔ CUBE Overlap/);
  assert.match(html, /66\.7%/);
});

test("ReconciliationTable computes signed buy/sell slippage bps and trade summaries", () => {
  // Buy paid higher -> +10 bps adverse; Sell filled higher -> -10 bps improvement
  assert.equal(Number(computeSlippageBps(1000, 1001, "buy")?.toFixed(1)), 10.0);
  assert.equal(
    Number(computeSlippageBps(1000, 1001, "sell")?.toFixed(1)),
    -10.0
  );
  assert.equal(computeSlippageBps(1000, null, "buy"), null);

  const rows: ReconciliationRow[] = [
    {
      timestamp: "2026-08-05 09:30:01",
      instrument: "rb2610",
      side: "buy",
      refPrice: 3500,
      actualPrice: 3501,
      refQty: 10,
      actualQty: 10,
      pnlDelta: -100,
    },
    {
      timestamp: "2026-08-05 10:15:00",
      instrument: "au2612",
      side: "sell",
      refPrice: 600,
      actualPrice: 599.4,
      refQty: 4,
      actualQty: 4,
      pnlDelta: -240,
      note: "Queue slippage during open auction",
    },
    {
      timestamp: "2026-08-05 13:30:05",
      instrument: "IF2609",
      side: "buy",
      refPrice: 4000,
      actualPrice: 4000,
      refQty: 2,
      actualQty: 1,
      pnlDelta: 0,
    },
    {
      timestamp: "2026-08-05 14:45:00",
      instrument: "cu2609",
      side: "sell",
      refPrice: 75000,
      actualPrice: null,
      refQty: 1,
      actualQty: 0,
      pnlDelta: -50,
    },
  ];

  assert.equal(resolveReconciliationStatus(rows[0], 5), "matched");
  assert.equal(resolveReconciliationStatus(rows[1], 5), "slippage");
  assert.equal(resolveReconciliationStatus(rows[2], 5), "partial");
  assert.equal(resolveReconciliationStatus(rows[3], 5), "missed");

  const summary = summarizeReconciliation(rows, 5);
  assert.equal(summary.count, 4);
  assert.equal(summary.matchedCount, 1);
  assert.equal(summary.driftedCount, 1);
  assert.equal(summary.partialCount, 1);
  assert.equal(summary.missedCount, 1);
  assert.equal(summary.totalQtyDelta, -2);
  assert.equal(summary.totalPnlDelta, -390);

  const html = renderToStaticMarkup(
    createElement(ReconciliationTable, {
      id: "tbl-recon",
      title: "Backtest vs. Sim Execution",
      rows,
    })
  );
  assert.match(html, /id="tbl-recon"/);
  assert.match(html, /data-reference-kind="table"/);
  assert.match(html, /rb2610/);
  assert.match(html, /DRIFT/);
  assert.match(html, /PARTIAL/);
  assert.match(html, /MISSED/);
});

test("content quality validator recognizes RooflineChart, TimelineTrace, and ReconciliationTable as cross-reference targets", () => {
  const source = `
## Results

See <CrossReference target="fig-roofline" label="Figure 1" />, <CrossReference target="fig-trace" label="Figure 2" />, and <CrossReference target="tbl-recon" label="Table 1" />.

<RooflineChart id="fig-roofline" ceilings={[]} kernels={[]} />
<TimelineTrace id="fig-trace" events={[]} />
<ReconciliationTable id="tbl-recon" rows={[]} />
`;

  const issues = validateContentQuality(source, {
    articlePaths: new Set<string>(),
  });
  assert.deepEqual(issues, []);
});
