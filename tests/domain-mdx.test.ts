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
import {
  MemoryLayout,
  analyzeMemoryLayout,
  formatByteSize,
} from "@/components/mdx/charts/memory-layout";
import {
  OrderBookDepth,
  analyzeOrderBook,
  simulateMarketSweep,
} from "@/components/mdx/charts/order-book-depth";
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

test("MemoryLayout analyzes 2D lifetime buffer reuse, conflicts, and 1D alignment padding", () => {
  assert.equal(formatByteSize(256), "256 B");
  assert.equal(formatByteSize(128 * 1024), "128 KiB");
  assert.equal(formatByteSize(2 * 1024 * 1024), "2 MiB");

  // 2D StaticMemoryPlanner reuse: buf_a [0,2) and buf_c [2,4) safely share offset 0
  const plan2d = analyzeMemoryLayout(
    [
      { name: "QKV_out", offsetBytes: 0, sizeBytes: 128 * 1024, startStep: 0, endStep: 2 },
      { name: "Attn_tmp", offsetBytes: 128 * 1024, sizeBytes: 64 * 1024, startStep: 1, endStep: 3 },
      { name: "MLP_up", offsetBytes: 0, sizeBytes: 128 * 1024, startStep: 2, endStep: 4 },
    ],
    { capacityBytes: 256 * 1024, alignmentBytes: 256 }
  );
  assert.equal(plan2d.mode, "2d-lifetime");
  assert.equal(plan2d.peakBytes, 192 * 1024);
  assert.equal(plan2d.totalAllocatedBytes, 320 * 1024);
  assert.equal(plan2d.conflicts.length, 0);
  assert.equal(plan2d.misalignedCount, 0);
  assert.ok(plan2d.reuseFactor > 1.6);

  // Overlapping byte range + overlapping lifetime triggers a conflict
  const conflictPlan = analyzeMemoryLayout([
    { name: "A", offsetBytes: 0, sizeBytes: 1024, startStep: 0, endStep: 3 },
    { name: "B", offsetBytes: 512, sizeBytes: 1024, startStep: 2, endStep: 4 },
  ]);
  assert.equal(conflictPlan.conflicts.length, 1);

  // 1D linear strip detects internal padding and misaligned start offsets
  const strip1d = analyzeMemoryLayout(
    [
      { name: "Ping_A", offsetBytes: 0, sizeBytes: 65536, bank: "Ping" },
      { name: "Pong_A", offsetBytes: 65792, sizeBytes: 65536, bank: "Pong" },
      { name: "Misaligned", offsetBytes: 131340, sizeBytes: 1024 },
    ],
    { capacityBytes: 262144, alignmentBytes: 256 }
  );
  assert.equal(strip1d.mode, "1d-strip");
  assert.equal(strip1d.internalGapBytes, 268);
  assert.equal(strip1d.misalignedCount, 1);

  const html = renderToStaticMarkup(
    createElement(MemoryLayout, {
      id: "fig-sram-plan",
      title: "Static SRAM Arena Plan",
      capacityBytes: 256 * 1024,
      alignmentBytes: 256,
      blocks: [
        { name: "QKV_out", offsetBytes: 0, sizeBytes: 128 * 1024, startStep: 0, endStep: 2 },
        { name: "MLP_up", offsetBytes: 0, sizeBytes: 128 * 1024, startStep: 2, endStep: 4 },
      ],
    })
  );
  assert.match(html, /id="fig-sram-plan"/);
  assert.match(html, /data-reference-kind="chart"/);
  assert.match(html, /Static SRAM Arena Plan/);
  assert.match(html, /2\.00×/);
});

test("OrderBookDepth computes spread, imbalance, spread guard, and multi-level market sweep VWAP", () => {
  const bids = [
    { price: 3411.0, size: 10 },
    { price: 3412.0, size: 6 },
    { price: 3410.0, size: 14 },
  ];
  const asks = [
    { price: 3415.0, size: 12 },
    { price: 3413.0, size: 4 },
    { price: 3414.0, size: 8 },
  ];

  const book = analyzeOrderBook(bids, asks, { tickSize: 1.0, maxSpreadTicks: 2 });
  assert.equal(book.bestBid, 3412.0);
  assert.equal(book.bestAsk, 3413.0);
  assert.equal(book.midPrice, 3412.5);
  assert.equal(book.spreadTicks, 1);
  assert.equal(book.totalBidSize, 30);
  assert.equal(book.totalAskSize, 24);
  assert.equal(book.spreadGuardStatus, "pass");

  // Wide spread triggers spread guard HOLD
  const wideBook = analyzeOrderBook(
    [{ price: 540.0, size: 5 }],
    [{ price: 540.8, size: 5 }],
    { tickSize: 0.1, maxSpreadTicks: 5 }
  );
  assert.equal(Number(wideBook.spreadTicks?.toFixed(1)), 8.0);
  assert.equal(wideBook.spreadGuardStatus, "hold");

  // Sweep 10 lots across asks: 4 @ 3413 + 6 @ 3414 -> VWAP = 3413.6
  const sweep = simulateMarketSweep(book.asks, "buy", 10, book.midPrice, 1.0);
  assert.equal(sweep.filledQty, 10);
  assert.equal(sweep.unfilledQty, 0);
  assert.equal(sweep.levelsConsumed, 2);
  assert.equal(Number(sweep.vwap?.toFixed(2)), 3413.6);
  assert.equal(Number(sweep.slippageVsMidTicks?.toFixed(2)), 1.1);
  assert.ok((sweep.slippageVsMidBps ?? 0) > 0);

  const html = renderToStaticMarkup(
    createElement(OrderBookDepth, {
      id: "fig-rb-depth",
      symbol: "SHFE.rb2701",
      title: "Rebar L2 Order Book",
      bids,
      asks,
      tickSize: 1.0,
      maxSpreadTicks: 2,
      defaultSweepQty: 10,
      defaultSweepSide: "buy",
    })
  );
  assert.match(html, /id="fig-rb-depth"/);
  assert.match(html, /data-reference-kind="chart"/);
  assert.match(html, /SHFE\.rb2701/);
  assert.match(html, /Spread guard: PASS/);
  assert.match(html, /3413\.6/);
});

test("content quality validator recognizes all domain charts, diagrams, and tables as cross-reference targets", () => {
  const source = `
## Results

See <CrossReference target="fig-roofline" label="Figure 1" />, <CrossReference target="fig-trace" label="Figure 2" />, <CrossReference target="fig-mem" label="Figure 3" />, <CrossReference target="fig-book" label="Figure 4" />, <CrossReference target="fig-arch" label="Figure 5" />, <CrossReference target="fig-flow" label="Figure 6" />, <CrossReference target="fig-bt" label="Figure 7" />, <CrossReference target="fig-candle" label="Figure 8" />, <CrossReference target="tbl-metrics" label="Table 1" />, and <CrossReference target="tbl-recon" label="Table 2" />.

<RooflineChart id="fig-roofline" ceilings={[]} kernels={[]} />
<TimelineTrace id="fig-trace" events={[]} />
<MemoryLayout id="fig-mem" blocks={[]} />
<OrderBookDepth id="fig-book" bids={[]} asks={[]} />
<ArchitectureDiagram id="fig-arch" nodes={[]} edges={[]} />
<MermaidDiagram id="fig-flow" chart="flowchart LR\nA-->B" />
<BacktestChart id="fig-bt" equity={[]} />
<CandleChart id="fig-candle" data={[]} />
<MetricTable id="tbl-metrics" metrics={[]} rows={[]} />
<ReconciliationTable id="tbl-recon" rows={[]} />
`;

  const issues = validateContentQuality(source, {
    articlePaths: new Set<string>(),
  });
  assert.deepEqual(issues, []);
});
