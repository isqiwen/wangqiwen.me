import { notFound } from "next/navigation";
import { MemoryLayout } from "@/components/mdx/charts/memory-layout";
import { OrderBookDepth } from "@/components/mdx/charts/order-book-depth";
import { CandleChart } from "@/components/mdx/charts/candle-chart";
import { BacktestChart } from "@/components/mdx/charts/backtest-chart";
import { Chart } from "@/components/mdx/charts/chart";
import { ScatterPlot } from "@/components/mdx/charts/scatter-plot";
import { Histogram } from "@/components/mdx/charts/histogram";
import { BoxPlot } from "@/components/mdx/charts/box-plot";
import { Heatmap } from "@/components/mdx/charts/heatmap";
import { ConfusionMatrix } from "@/components/mdx/charts/confusion-matrix";
import { DecisionTree } from "@/components/mdx/charts/decision-tree";
import { EquationNumbering } from "@/components/mdx/academic/equation-numbering";
import { EquationGroup } from "@/components/mdx/academic/equation-group";
import { TheoremBlock } from "@/components/mdx/academic/theorem-block";
import { ProofBlock } from "@/components/mdx/academic/proof-block";
import { DerivationBlock } from "@/components/mdx/academic/derivation-block";
import { PaperCard } from "@/components/mdx/academic/paper-card";
import { SourceExcerpt } from "@/components/mdx/academic/source-excerpt";
import { EvidenceChain } from "@/components/mdx/academic/evidence-chain";
import { TaskSpecCard } from "@/components/mdx/academic/task-spec-card";
import { Stats, Stat } from "@/components/mdx/academic/stats";
import { AblationTable } from "@/components/mdx/academic/ablation-table";
import { LeaderboardTable } from "@/components/mdx/academic/leaderboard-table";
import { RegressionTable } from "@/components/mdx/academic/regression-table";
import { Callout } from "@/components/mdx/prose/callout";
import { Blockquote } from "@/components/mdx/prose/blockquote";
import { Steps, Step } from "@/components/mdx/prose/steps";
import { Tabs, Tab } from "@/components/mdx/prose/tabs";
import { Compare } from "@/components/mdx/prose/compare";
import { Timeline, TimelineItem } from "@/components/mdx/prose/timeline";
import { Accordion, AccordionItem } from "@/components/mdx/prose/accordion";
import { KeyValueList, KeyValueItem } from "@/components/mdx/prose/key-value";
import { Diff } from "@/components/mdx/prose/diff";
import { FileTree } from "@/components/mdx/prose/file-tree";
import { TerminalBlock } from "@/components/mdx/prose/terminal-block";
import {
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
} from "@/components/mdx/prose/table";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Component Showcase (Dev)",
  robots: { index: false, follow: false },
};

const CANDLE_DATA = [
  { time: "2026-03-02", open: 3410, high: 3432, low: 3398, close: 3425, volume: 18420 },
  { time: "2026-03-03", open: 3425, high: 3448, low: 3415, close: 3441, volume: 21310 },
  { time: "2026-03-04", open: 3441, high: 3452, low: 3408, close: 3416, volume: 24980 },
  { time: "2026-03-05", open: 3416, high: 3435, low: 3392, close: 3402, volume: 19650 },
  { time: "2026-03-06", open: 3402, high: 3440, low: 3396, close: 3436, volume: 22100 },
  { time: "2026-03-09", open: 3436, high: 3468, low: 3430, close: 3461, volume: 28540 },
  { time: "2026-03-10", open: 3461, high: 3479, low: 3445, close: 3453, volume: 23400 },
  { time: "2026-03-11", open: 3453, high: 3485, low: 3449, close: 3478, volume: 26810 },
  { time: "2026-03-12", open: 3478, high: 3502, low: 3470, close: 3494, volume: 31200 },
  { time: "2026-03-13", open: 3494, high: 3510, low: 3466, close: 3472, volume: 27450 },
  { time: "2026-03-16", open: 3472, high: 3496, low: 3460, close: 3488, volume: 22900 },
  { time: "2026-03-17", open: 3488, high: 3524, low: 3482, close: 3518, volume: 34120 },
  { time: "2026-03-18", open: 3518, high: 3535, low: 3501, close: 3509, volume: 25600 },
  { time: "2026-03-19", open: 3509, high: 3542, low: 3504, close: 3537, volume: 29870 },
];

const CANDLE_EMA = CANDLE_DATA.map((bar, index) => ({
  time: bar.time,
  value: Number((3412 + index * 8.4).toFixed(1)),
}));

export default function DevComponentShowcasePage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <article
      data-equation-root="true"
      className="post-prose mx-auto mb-20 w-full max-w-[40rem]"
    >
      <EquationNumbering />
      <header className="mb-10 border-b border-[var(--rule)] pb-6 font-sans">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          Local Development Only · Visual QA Harness
        </p>
        <h1 className="mt-2 text-[28px] font-bold tracking-[-0.025em] text-[var(--ink-strong)]">
          MDX Component Showcase
        </h1>
        <p className="mt-2 text-[14px] leading-6 text-[var(--ink-muted)]">
          Renders every registered MDX component not currently mounted in published
          essays across both light and dark modes.
        </p>
      </header>

      {/* ─── SECTION 1: DOMAIN & STATISTICAL CHARTS ─── */}
        <h2 id="sec-charts" className="mt-12 text-xl font-semibold text-[var(--ink-strong)]">
          1. Domain &amp; Statistical Charts
        </h2>

        <MemoryLayout
          id="demo-memory-2d"
          title="StaticMemoryPlanner — 2D SRAM Lifetime Reuse"
          description="Disjoint activation tensors share fixed SRAM byte offsets across graph steps without runtime allocation."
          capacityBytes={512 * 1024}
          alignmentBytes={256}
          stepLabels={["Op 0", "Op 1", "Op 2", "Op 3", "Op 4", "Op 5"]}
          blocks={[
            {
              name: "Ping A/B",
              offsetBytes: 0,
              sizeBytes: 128 * 1024,
              startStep: 0,
              endStep: 3,
              bank: "Ping",
              note: "Input tile pair for K-tiles 0..3",
            },
            {
              name: "Pong A/B",
              offsetBytes: 128 * 1024,
              sizeBytes: 128 * 1024,
              startStep: 1,
              endStep: 4,
              bank: "Pong",
              note: "Double-buffered prefetch bank",
            },
            {
              name: "Acc C",
              offsetBytes: 256 * 1024,
              sizeBytes: 128 * 1024,
              startStep: 0,
              endStep: 6,
              bank: "Accum",
              note: "FP32 resident accumulator tile",
            },
            {
              name: "RMSNorm Tmp",
              offsetBytes: 0,
              sizeBytes: 96 * 1024,
              startStep: 3,
              endStep: 5,
              bank: "Reuse",
              note: "Reuses freed Ping slot after step 3",
            },
            {
              name: "SiLU Out",
              offsetBytes: 128 * 1024,
              sizeBytes: 128 * 1024,
              startStep: 4,
              endStep: 6,
              bank: "Reuse",
              note: "Reuses Pong slot for epilogue output",
            },
          ]}
          caption="2D lifetime mode confirming 0 overlapping byte conflicts and 256 B burst alignment."
        />

        <MemoryLayout
          id="demo-memory-1d"
          title="1D Struct Packing & 256 B DMA Burst Alignment"
          description="Linear byte-offset view highlighting unused padding gaps and alignment checks."
          capacityBytes={1024}
          alignmentBytes={256}
          blocks={[
            { name: "Header", offsetBytes: 0, sizeBytes: 192, bank: "Meta" },
            { name: "TileDesc", offsetBytes: 256, sizeBytes: 256, bank: "DMA" },
            { name: "FenceTable", offsetBytes: 512, sizeBytes: 180, bank: "Sync" },
            { name: "TailPad", offsetBytes: 768, sizeBytes: 256, bank: "Scratch" },
          ]}
          caption="1D linear strip surfaces internal padding gaps (192–256 B and 692–768 B)."
        />

        <OrderBookDepth
          id="demo-orderbook"
          symbol="SHFE.rb2701"
          title="L2 Order Book Depth & Market-Sweep Slippage"
          description="Interactive 5-level book with max_spread_ticks guard and multi-level sweep VWAP simulator."
          tickSize={1}
          maxSpreadTicks={2}
          priceDecimals={1}
          unitLabel="lots"
          defaultSweepQty={24}
          bids={[
            { price: 3412.0, size: 14, label: "Best Bid" },
            { price: 3411.0, size: 28 },
            { price: 3410.0, size: 42 },
            { price: 3409.0, size: 35 },
            { price: 3408.0, size: 51 },
          ]}
          asks={[
            { price: 3413.0, size: 11, label: "Best Ask" },
            { price: 3414.0, size: 19 },
            { price: 3415.0, size: 34 },
            { price: 3416.0, size: 48 },
            { price: 3417.0, size: 62 },
          ]}
          caption="Sweeping 24 lots on the buy side crosses two ask levels (11 @ 3413 + 13 @ 3414)."
        />

        <CandleChart
          id="demo-candle"
          symbol="SHFE.rb2701"
          title="Daily Rebar Futures — OHLCV + EMA Overlay"
          data={CANDLE_DATA}
          overlays={[{ label: "EMA-10", data: CANDLE_EMA }]}
          priceLines={[{ price: 3460, title: "Breakout", dashed: true }]}
          caption="Interactive lightweight-charts canvas adapting background, grid, candles, and overlays to theme."
        />

        <BacktestChart
          id="demo-backtest"
          title="Out-of-Sample Strategy Equity vs. Equal-Weight Commodity Index"
          labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"]}
          equity={[1.0, 1.03, 1.01, 1.07, 1.12, 1.09, 1.16, 1.21, 1.19, 1.26]}
          benchmark={[1.0, 1.01, 0.99, 1.02, 1.04, 1.01, 1.03, 1.05, 1.04, 1.06]}
          strategyLabel="Trend + Carry"
          benchmarkLabel="Commodity EW"
          caption="Cumulative equity curve paired with synchronized drawdown panel."
        />

        <Chart
          id="demo-chart"
          title="Multi-Series Latency & 95% Bootstrap Interval"
          description="Comparing C++20 single-path order validation latency across load tiers."
          xLabels={["100/s", "500/s", "1k/s", "2k/s", "5k/s"]}
          series={[
            {
              label: "C++20 WAL Path (μs)",
              type: "line",
              data: [18, 21, 26, 35, 52],
              interval: {
                lower: [15, 18, 22, 30, 44],
                upper: [22, 25, 31, 41, 63],
                label: "95% CI",
              },
            },
            {
              label: "Python Prototype (μs)",
              type: "line",
              data: [42, 58, 84, 128, 210],
            },
          ]}
          caption="Confidence band and legend contrast check in both light and dark modes."
        />

        <ScatterPlot
          id="demo-scatter"
          title="Realized Slippage vs. Book Imbalance"
          description="Per-fill slippage in bps plotted against touch queue imbalance."
          xLabel="Order Book Imbalance"
          yLabel="Slippage (bps)"
          series={[
            {
              label: "Matched Fills",
              points: [
                { x: -0.4, y: 1.2 },
                { x: -0.1, y: 0.5 },
                { x: 0.2, y: -0.8 },
                { x: 0.45, y: -1.4 },
                { x: 0.15, y: 2.1 },
              ],
            },
            {
              label: "Repriced Legs",
              points: [
                { x: -0.7, y: 6.8, label: "i2701" },
                { x: -0.55, y: 4.5 },
                { x: -0.3, y: 3.9 },
              ],
            },
          ]}
          caption="Scatter plot with labeled outlier and adaptive point stroke."
        />

        <Histogram
          id="demo-histogram"
          title="Tick-to-Order Decision Latency Distribution"
          xLabel="Latency Bucket (μs)"
          yLabel="Orders"
          bins={[
            { label: "0–20", count: 412 },
            { label: "20–40", count: 688 },
            { label: "40–60", count: 294 },
            { label: "60–80", count: 118 },
            { label: "80–100", count: 44 },
            { label: "100+", count: 16 },
          ]}
          caption="Histogram bars and axis typography."
        />

        <BoxPlot
          id="demo-boxplot"
          title="Kernel Dispatch Latency by Backend (μs)"
          yLabel="Latency (μs)"
          items={[
            { label: "CPU FP32", lowerWhisker: 120, q1: 148, median: 165, q3: 184, upperWhisker: 215 },
            { label: "CUDA", lowerWhisker: 26, q1: 29, median: 31, q3: 34, upperWhisker: 41 },
            { label: "SimNPU", lowerWhisker: 8, q1: 9, median: 11, q3: 19, upperWhisker: 34 },
          ]}
          caption="Whisker, IQR box, and median markers."
        />

        <Heatmap
          title="Effective Throughput (TFLOP/s) by Tile Shape × Batch"
          rows={["64×64", "128×128", "256×256"]}
          columns={["M=1", "M=8", "M=64", "M=128"]}
          values={[
            [0.21, 1.54, 6.2, 8.9],
            [0.25, 1.89, 10.4, 13.8],
            [0.24, 1.81, 12.1, 15.6],
          ]}
          lowLabel="0.2"
          highLabel="15.6"
          caption="Color-mix heatmap cells adapt cleanly between warm paper and dark carbon."
        />

        <ConfusionMatrix
          title="Hardware Bottleneck Classifier — Predicted vs. Actual Regime"
          labels={["Memory", "Bubble", "Compute"]}
          values={[
            [46, 3, 1],
            [2, 31, 2],
            [0, 2, 38],
          ]}
          caption="Row-normalized confusion matrix with diagonal accent."
        />

        <DecisionTree
          title="Pre-Trade Spread Guard Triage"
          question="How should the executor handle a signal when live ask − bid exceeds max_spread_ticks?"
          branches={[
            {
              label: "Order is risk-reducing close",
              outcome: "Proceed with protective limit band",
              detail: "Never trap an account inside a losing or expiring contract.",
              tone: "success",
            },
            {
              label: "Order opens new exposure",
              outcome: "Hold batch and retry on fresh quote",
              detail: "Expires cleanly if spread fails to normalize within leg timeout.",
              tone: "caution",
            },
          ]}
          caption="DecisionTree tone borders mapped to adaptive chart semantic tokens."
        />

        {/* ─── SECTION 2: ACADEMIC & EXPERIMENTAL BLOCKS ─── */}
        <h2 id="sec-academic" className="mt-14 text-xl font-semibold text-[var(--ink-strong)]">
          2. Academic &amp; Experimental Blocks
        </h2>

        <EquationGroup
          title="Double-Buffered Tile Latency Bounds"
          caption="Steady-state tile cycle bounds across prologue, pipelined interior, and epilogue."
          equations={[
            {
              id: "demo-eq-prologue",
              title: "Prologue + Interior + Epilogue",
              tex: "T_{\\text{tile}} = t_{\\text{DMA}} + (N_k - 1)\\max(t_{\\text{DMA}}, t_{\\text{Cube}}) + t_{\\text{Cube}} + t_{\\text{store}}",
              note: "Overlap hides interior stalls whenever DMA and Cube times match.",
            },
            {
              id: "demo-eq-overlap",
              title: "Overlap Efficiency",
              tex: "\\eta_{\\text{overlap}} = \\frac{T_{\\text{DMA}} \\cap T_{\\text{Cube}}}{\\min(T_{\\text{DMA}}, T_{\\text{Cube}})}",
            },
          ]}
        />

        <TheoremBlock
          id="demo-theorem-1"
          kind="proposition"
          label="1"
          title="Monotonic Gross Risk Bound"
          footer="Holds across crash recovery whenever WAL replay runs before exchange sync."
        >
          Counting confirmed positions alongside in-flight and unconfirmed opening orders
          guarantees that realized exchange exposure never exceeds the configured ceiling.
        </TheoremBlock>

        <ProofBlock title="Sketch" strategy="Invariant induction">
          Every state transition either increments pending exposure prior to socket write
          (via fsynced WAL commit) or decrements it only upon terminal broker confirmation.
        </ProofBlock>

        <DerivationBlock
          title="Tiled HBM Arithmetic Intensity"
          caption="Reducing global GEMM traffic to per-tile SRAM working sets."
          steps={[
            {
              label: "Step 1",
              title: "Compute operations per output tile",
              equation: "F_{\\text{tile}} = 2 \\, T_m T_n T_k",
              note: "Multiply-add counted as 2 FLOPs.",
            },
            {
              label: "Step 2",
              title: "Divide by HBM input bytes",
              equation: "I_{\\text{tiled}} = \\frac{2 \\, T_m T_n}{b_{\\text{elem}}(T_m + T_n)}",
              note: "Independent of global M once tiles stream separately.",
            },
          ]}
        />

        <PaperCard
          title="Roofline: An Insightful Visual Performance Model for Multicore Architectures"
          authors={["Samuel Williams", "Andrew Waterman", "David Patterson"]}
          venue="Communications of the ACM"
          year={2009}
          status="Foundational"
          tags={["Roofline", "Systems", "Performance"]}
          links={[{ label: "DOI", href: "https://doi.org/10.1145/1498765.1498785" }]}
        >
          Establishes the arithmetic intensity ridge point connecting memory bandwidth
          and peak compute ceilings.
        </PaperCard>

        <SourceExcerpt
          title="Pre-Trade Gate Specification (Internal Design Note)"
          source="Asterion Execution Manual, §4.2"
          locator="Gate 4 · STP & Delivery Cutoff"
          date="2026-02"
          transcription="Opening orders are blocked 8 trading days prior to INE delivery month; risk-reducing closes remain exempt."
          note="Shared between live C++ Trading daemon and Python Lab replay engine."
        />

        <EvidenceChain
          title="Crash-Recovery Verification Chain"
          items={[
            { stage: "Journal", title: "fsync WAL Intent", detail: "Durable local record before send.", tone: "default" },
            { stage: "Reconcile", title: "Query Broker Snapshot", detail: "Resolve unknown in-flight orders.", tone: "caution" },
            { stage: "Resume", title: "Restore Risk Budget", detail: "Re-enable strategy ticks cleanly.", tone: "success" },
          ]}
          caption="EvidenceChain nodes rendered with adaptive semantic tokens."
        />

        <TaskSpecCard
          title="Futures Execution Replay Environment"
          domain="Quantitative Systems"
          environment="Asterion PIT Replay Engine"
          goal="Match live order state machine transitions and slippage bounds bit-for-bit."
          observations={["L1/L2 bar snapshots", "Frozen account equity", "Exchange margin & tick table"]}
          actions={["Target contract lots", "Target portfolio weights"]}
          successCriteria={["Zero unlogged order states", "Mean fill drift <= 5 bps"]}
        />

        <Stats>
          <Stat value="87.5%" label="DMA / Cube Overlap" trend="Ping/Pong 128×128 SRAM tiling" />
          <Stat value="1.74×" label="Tile Speedup" trend="4,224 → 2,432 cycles per output tile" />
        </Stats>

        <AblationTable
          title="Runtime Optimization Ablation (M = 128, FP32)"
          variantLabel="Configuration"
          metrics={[
            { key: "cycles", label: "Tile Cycles", direction: "lower" },
            { key: "overlap", label: "Overlap", direction: "higher" },
            { key: "gflops", label: "Throughput (GF/s)", direction: "higher" },
          ]}
          rows={[
            { label: "Baseline (Serial SRAM)", values: { cycles: 4224, overlap: "0.0%", gflops: 7944 } },
            { label: "+ Ping/Pong Double Buffer", values: { cycles: 2432, overlap: "87.5%", gflops: 13797 }, note: "Eliminates interior bubbles" },
            { label: "+ Epilogue C-Tile Overlap", values: { cycles: 2304, overlap: "93.8%", gflops: 14563 }, note: "Requires extra 64 KiB SRAM" },
          ]}
          caption="AblationTable comparison across incremental optimizations."
        />

        <LeaderboardTable
          title="GEMM Kernel Throughput Leaderboard"
          scoreLabel="Throughput"
          deltaLabel="vs. Serial"
          entries={[
            { label: "SimNPU Double-Buf + C-Overlap", score: 14563, delta: "+83.3%", tag: "Simulated", secondary: "128×128 FP32" },
            { label: "SimNPU Ping/Pong Double-Buf", score: 13797, delta: "+73.7%", tag: "Simulated", secondary: "128×128 FP32" },
            { label: "SimNPU Serial Baseline", score: 7944, delta: "0.0%", tag: "Baseline", secondary: "128×128 FP32" },
          ]}
          caption="LeaderboardTable ranking layout."
        />

        <RegressionTable
          title="Execution Slippage Determinants (OLS, bps)"
          models={[
            { key: "m1", label: "(1) Base", detail: "All fills" },
            { key: "m2", label: "(2) Session FE", detail: "With controls" },
          ]}
          panels={[
            {
              title: "Microstructure Covariates",
              rows: [
                {
                  label: "Touch Spread (ticks)",
                  values: {
                    m1: { value: "1.42", annotation: "***", standardError: "(0.18)" },
                    m2: { value: "1.28", annotation: "***", standardError: "(0.16)" },
                  },
                },
                {
                  label: "Order Size / Depth",
                  values: {
                    m1: { value: "3.85", annotation: "**", standardError: "(1.12)" },
                    m2: { value: "3.41", annotation: "**", standardError: "(1.04)" },
                  },
                },
              ],
            },
            {
              title: "Diagnostics",
              rows: [
                { label: "Observations", kind: "statistic", values: { m1: "1,482", m2: "1,482" } },
                { label: "Adj. R²", kind: "statistic", values: { m1: "0.41", m2: "0.49" } },
              ],
            },
          ]}
          notes="Standard errors clustered by trading session in parentheses."
        />

        {/* ─── SECTION 3: PROSE & INTERACTIVE UI BLOCKS ─── */}
        <h2 id="sec-prose" className="mt-14 text-xl font-semibold text-[var(--ink-strong)]">
          3. Prose &amp; Interactive UI Blocks
        </h2>

        <Callout type="note">
          Note variant: verifies quiet warm surface contrast in both light and dark modes.
        </Callout>
        <Callout type="important">
          Important variant: verifies crisp ink-strong emphasis rule and readability.
        </Callout>
        <Callout type="caution">
          Caution variant: verifies amber border and tinted background contrast in light and dark modes.
        </Callout>

        <Blockquote>
          Make hardware constraints explicit in the abstraction layer rather than pretending
          every accelerator behaves like a cache-coherent CPU.
        </Blockquote>

        <Steps title="Safe Strategy Promotion Checklist">
          <Step title="Freeze source & dataset digest">
            Snapshot strategy code and bind exact Warehouse SHA-256 dataset IDs.
          </Step>
          <Step title="Verify paper replay parity">
            Confirm warmup bars emit zero orders and risk bounds match C++ Trading rules.
          </Step>
          <Step title="Enable live per-account daemon">
            Start isolated systemd unit with exclusive WAL lock and post-close reconciliation.
          </Step>
        </Steps>

        <Tabs caption="Interactive Tabs switcher with syntax highlighting">
          <Tab title="C++20 HAL">
            <pre>
              <code className="language-cpp">{`struct BufferDesc {\n  size_t bytes;\n  size_t alignment = 256;\n  MemorySpace space = MemorySpace::DeviceSRAM;\n};`}</code>
            </pre>
          </Tab>
          <Tab title="Python Replay">
            <pre>
              <code className="language-python">{`def ready(ctx) -> bool:\n    return ctx.bars_seen >= ctx.warmup_window`}</code>
            </pre>
          </Tab>
        </Tabs>

        <Compare
          leftTitle="Single-Buffered SRAM"
          rightTitle="Ping/Pong Double Buffering"
          left="DMA and Cube strictly alternate on one input slot; 0% overlap and 4,224 cycles per tile."
          right="DMA prefetches tile t+1 into the idle bank while Cube computes tile t; 87.5% overlap and 2,432 cycles."
        />

        <Timeline>
          <TimelineItem date="09:00:00" title="Session Open & Warmup Verification">
            Trading daemon validates recorded warmup prefix before enabling live bar emission.
          </TimelineItem>
          <TimelineItem date="15:00:05" title="Post-Close Reconciliation">
            Automated blotter matches live fills against paper replay and flags drift above 5 bps.
          </TimelineItem>
        </Timeline>

        <Accordion>
          <AccordionItem title="Why does 128×128 tiling pin HBM intensity at M=512?" open>
            Without an inter-tile L2 cache, each output tile reloads its A and B stripes independently
            from HBM, making effective intensity a function of tile dimensions alone.
          </AccordionItem>
          <AccordionItem title="Why are risk-reducing closes exempt from opening gates?">
            Blocking closes during margin spikes or delivery cutoffs traps the account in an unhedged position.
          </AccordionItem>
        </Accordion>

        <KeyValueList>
          <KeyValueItem label="SRAM Capacity" value="2 MiB software-managed scratchpad" />
          <KeyValueItem label="DMA Alignment" value="256-byte burst boundary" />
        </KeyValueList>

        <Diff
          view="split"
          language="cpp"
          beforeTitle="serial_gemm.cpp"
          afterTitle="double_buf_gemm.cpp"
          before={`uint64_t dma_start = std::max(dma_free, cube_free);\nuint64_t dma_end = dma_start + load_cycles;\nuint64_t cube_start = dma_end;\nuint64_t cube_end = cube_start + mma_cycles;`}
          after={`uint64_t dma_start = dma_free;\nuint64_t dma_end = dma_start + load_cycles;\nuint64_t cube_start = std::max(cube_free, dma_end);\nuint64_t cube_end = cube_start + mma_cycles;`}
        />

        <FileTree
          rootLabel="hetero-runtime-lab"
          paths={[
            "include/runtime/buffer.hpp",
            "include/runtime/device.hpp",
            "src/planner/static_memory_planner.cpp",
            "src/backends/simnpu_device.cpp",
            "tests/golden_verifier_test.cpp",
            "CMakeLists.txt",
          ]}
        />

        <TerminalBlock
          title="Co-Verification Test Run"
          lines={[
            "$ ctest --output-on-failure -R simnpu",
            "[info] Running GoldenVerifier against CPU FP32 reference...",
            "[success] tiny_llm_prefill_m128: cosine=0.999998 SNR=91.4dB",
            "[warn] tail_tile_unaligned: padded 192B -> 256B DMA burst",
            "[error] mock_missing_fence_test: expected RAW hazard caught",
          ]}
          caption="TerminalBlock syntax tones in light and dark modes."
        />

        <Table
          title="Hardware Memory Hierarchy Summary"
          label="Table 1"
          caption="Representative capacities and bandwidths used across benchmarks."
        >
          <THead>
            <TR>
              <TH>Tier</TH>
              <TH>Capacity</TH>
              <TH>Bandwidth</TH>
              <TH>Management</TH>
            </TR>
          </THead>
          <TBody>
            <TR>
              <TD>SimNPU SRAM</TD>
              <TD>2 MiB</TD>
              <TD>On-chip</TD>
              <TD>Explicit software planner</TD>
            </TR>
            <TR>
              <TD>SimNPU HBM</TD>
              <TD>16 GiB</TD>
              <TD>512 GB/s</TD>
              <TD>256 B DMA bursts</TD>
            </TR>
          </TBody>
        </Table>
    </article>
  );
}
