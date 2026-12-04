import { notFound } from "next/navigation";
import { A } from "@/components/a";
import { P } from "@/components/mdx/prose/p";
import { H1 } from "@/components/mdx/prose/h1";
import { H2 } from "@/components/mdx/prose/h2";
import { H3 } from "@/components/mdx/prose/h3";
import { H4 } from "@/components/mdx/prose/h4";
import { OL } from "@/components/mdx/prose/ol";
import { UL } from "@/components/mdx/prose/ul";
import { LI } from "@/components/mdx/prose/li";
import { HR } from "@/components/mdx/prose/hr";
import { Code } from "@/components/mdx/prose/code";
import { Snippet } from "@/components/mdx/prose/snippet";
import { Blockquote } from "@/components/mdx/prose/blockquote";
import { Callout } from "@/components/mdx/prose/callout";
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
import { Image } from "@/components/mdx/media/image";
import { Figure } from "@/components/mdx/media/figure";
import { Caption } from "@/components/mdx/media/caption";
import { Gallery } from "@/components/mdx/media/gallery";
import { MultiPanelFigure } from "@/components/mdx/media/multi-panel-figure";
import { VideoPlayer } from "@/components/mdx/media/video-player";
import { AudioPlayer } from "@/components/mdx/media/audio-player";
import { YouTube } from "@/components/mdx/media/youtube";
import { Tweet } from "@/components/mdx/media/tweet";
import { RooflineChart } from "@/components/mdx/charts/roofline-chart";
import { TimelineTrace } from "@/components/mdx/charts/timeline-trace";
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
import { MermaidDiagram } from "@/components/mdx/charts/mermaid-diagram";
import { ArchitectureDiagram } from "@/components/mdx/charts/architecture-diagram";
import { DecisionTree } from "@/components/mdx/charts/decision-tree";
import { EquationNumbering } from "@/components/mdx/academic/equation-numbering";
import { InlineMath, MathBlock } from "@/components/mdx/academic/math";
import { EquationGroup } from "@/components/mdx/academic/equation-group";
import { AutoEquationRef } from "@/components/mdx/academic/auto-equation-ref";
import { CrossReference } from "@/components/mdx/academic/cross-reference";
import { Definition } from "@/components/mdx/academic/definition";
import { TheoremBlock } from "@/components/mdx/academic/theorem-block";
import { ProofBlock } from "@/components/mdx/academic/proof-block";
import { DerivationBlock } from "@/components/mdx/academic/derivation-block";
import { Algorithm } from "@/components/mdx/academic/algorithm";
import {
  Citation,
  Bibliography,
  BibliographyItem,
} from "@/components/mdx/academic/citation";
import { PaperCard } from "@/components/mdx/academic/paper-card";
import { SourceExcerpt } from "@/components/mdx/academic/source-excerpt";
import { EvidenceChain } from "@/components/mdx/academic/evidence-chain";
import { TaskSpecCard } from "@/components/mdx/academic/task-spec-card";
import { ExperimentSetup } from "@/components/mdx/academic/experiment-setup";
import { Stats, Stat } from "@/components/mdx/academic/stats";
import { MetricTable } from "@/components/mdx/academic/metric-table";
import { ReconciliationTable } from "@/components/mdx/academic/reconciliation-table";
import { AblationTable } from "@/components/mdx/academic/ablation-table";
import { LeaderboardTable } from "@/components/mdx/academic/leaderboard-table";
import { RegressionTable } from "@/components/mdx/academic/regression-table";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All MDX Components (Dev)",
  robots: { index: false, follow: false },
};

function makeDiagramDataUri(
  title: string,
  subtitle: string,
  accent: string,
  bg = "#f5f4ec",
  ink = "#141413"
) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
    <rect width="640" height="420" fill="${bg}"/>
    <g stroke="#dedcd1" stroke-width="1" stroke-dasharray="4 6">
      <line x1="60" y1="90" x2="580" y2="90"/>
      <line x1="60" y1="180" x2="580" y2="180"/>
      <line x1="60" y1="270" x2="580" y2="270"/>
      <line x1="60" y1="340" x2="580" y2="340"/>
    </g>
    <rect x="76" y="130" width="150" height="170" rx="4" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="2"/>
    <rect x="246" y="100" width="150" height="200" rx="4" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="2"/>
    <rect x="416" y="160" width="150" height="140" rx="4" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-width="2"/>
    <text x="60" y="54" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="600" fill="${ink}">${title}</text>
    <text x="60" y="382" font-family="ui-monospace, monospace" font-size="14" fill="#5e5d59">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SVG_PANEL_A = makeDiagramDataUri("SRAM Ping/Pong Banks", "128x128 FP32 · 320 KiB resident", "#1e3a5f");
const SVG_PANEL_B = makeDiagramDataUri("DMA / Cube Overlap", "87.5% pipeline overlap · 1.74x speedup", "#2d5a3d");
const SVG_PANEL_C = makeDiagramDataUri("Pre-Trade WAL Gates", "fsync commit prior to broker dispatch", "#7c2d12");
const SVG_PANEL_DARK = makeDiagramDataUri("Dark-Tone Surface Panel", "Explicit dark canvas verification", "#7cb0e6", "#1b1a18", "#faf9f5");

// Valid 0.05s silent PCM WAV data URI for offline AudioPlayer QA (zero network calls)
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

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

const SECTIONS = [
  { id: "sec-prose", label: "01 Prose & UI" },
  { id: "sec-charts", label: "02 Charts & Diagrams" },
  { id: "sec-academic", label: "03 Academic & Math" },
  { id: "sec-tables", label: "04 Data Tables" },
  { id: "sec-media", label: "05 Media & Embeds" },
];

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
          Local Development Only · 100% Complete MDX Catalog
        </p>
        <h1 className="mt-2 text-[28px] font-bold tracking-[-0.025em] text-[var(--ink-strong)]">
          All Registered MDX Components
        </h1>
        <p className="mt-2 text-[14px] leading-6 text-[var(--ink-muted)]">
          Every component registered in <code className="font-mono">mdx-components.ts</code> rendered
          inside the canonical <code className="font-mono">40rem</code> prose / <code className="font-mono">60rem</code> breakout grid.
        </p>
        <nav aria-label="Showcase sections" className="mt-4 flex flex-wrap gap-2">
          {SECTIONS.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="inline-flex items-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-1 font-mono text-[11.5px] text-[var(--ink)] transition-colors hover:border-[var(--rule)] hover:bg-[var(--surface)] hover:text-[var(--ink-strong)]"
            >
              {section.label}
            </a>
          ))}
        </nav>
      </header>

      {/* ─── SECTION 1: PROSE & INTERACTIVE UI BLOCKS ─── */}
      <H2 id="sec-prose">1. Typography, Prose &amp; UI Primitives</H2>

      <H1>Heading Level 1 Preview (H1)</H1>
      <H3>Heading Level 3 Preview (H3)</H3>
      <H4>Heading Level 4 Preview (H4)</H4>

      <P>
        Standard paragraph (<Code>P</Code>) with inline code (<Code>256 B</Code>), an editorial link{" "}
        <A href="/about">About Qiwen Wang</A>, inline math <InlineMath tex="I_{\text{ridge}} = P_{\max} / B_{\max}" />,
        an auto equation reference <AutoEquationRef target="demo-eq-roofline" />, a cross-reference to{" "}
        <CrossReference target="demo-roofline" label="Figure 1" />, and a bibliography citation{" "}
        <Citation refId="williams-2009" label="[1]" />.
      </P>

      <UL>
        <LI>Unordered list item (<Code>UL</Code> / <Code>LI</Code>) verifying bullet alignment.</LI>
        <LI>Second item with <Code>tabular-nums</Code> spacing and inline emphasis.</LI>
      </UL>

      <OL>
        <LI>Ordered list step 1 (<Code>OL</Code> / <Code>LI</Code>) verifying numeric cadence.</LI>
        <LI>Ordered list step 2 checking baseline rhythm in both light and dark modes.</LI>
      </OL>

      <HR />

      <Blockquote>
        Make hardware constraints explicit in the abstraction layer rather than pretending
        every accelerator behaves like a cache-coherent CPU.
      </Blockquote>

      <Snippet
        language="cpp"
        label="simnpu_schedule.cpp"
        caption="Snippet component with syntax highlighting and hover copy button."
      >
        <code className="language-cpp">{`const uint64_t dma_start = enable_double_buffer
    ? dma_engine_free
    : std::max(dma_engine_free, cube_engine_free);
const uint64_t cube_start = std::max(cube_engine_free, dma_end);`}</code>
      </Snippet>

      <Callout type="note">
        Note variant: verifies quiet warm surface contrast in both light and dark modes.
      </Callout>
      <Callout type="important">
        Important variant: verifies crisp ink-strong emphasis rule and readability.
      </Callout>
      <Callout type="caution">
        Caution variant: verifies amber border and tinted background contrast in light and dark modes.
      </Callout>

      <Steps title="Safe Strategy Promotion Checklist (Steps / Step)">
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

      <Diff
        view="unified"
        language="cpp"
        beforeTitle="risk_gate_v1.cpp"
        afterTitle="risk_gate_v2.cpp"
        before={`if (spread_ticks > max_spread_ticks) {\n  return Reject("wide spread");\n}`}
        after={`if (!order.is_close && spread_ticks > max_spread_ticks) {\n  return Hold("wide spread on open");\n}`}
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
        title="Co-Verification Test Run (TerminalBlock)"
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
        title="Hardware Memory Hierarchy Summary (Table)"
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

      {/* ─── SECTION 2: DOMAIN & STATISTICAL CHARTS ─── */}
      <H2 id="sec-charts">2. Domain &amp; Statistical Charts</H2>

      <RooflineChart
        id="demo-roofline"
        title="RooflineChart — RTX 4060 Ti vs. SimNPU-v1 (FP32)"
        description="Log-log hardware ceilings paired with interactive kernel operating points."
        ceilings={[
          { label: "SimNPU-v1 (16.4T / 512 GB/s)", peakGflops: 16384, bandwidthGbps: 512, color: "var(--chart-1)" },
          { label: "RTX 4060 Ti (22T / 288 GB/s)", peakGflops: 22060, bandwidthGbps: 288, color: "var(--chart-2)", dashed: true },
        ]}
        kernels={[
          { label: "CUDA Decode M=1", intensity: 0.5, gflops: 68.6, ceiling: "RTX 4060 Ti (22T / 288 GB/s)", color: "var(--chart-2)" },
          { label: "SimNPU Decode M=1", intensity: 0.5, gflops: 253.3, ceiling: "SimNPU-v1 (16.4T / 512 GB/s)", color: "var(--chart-1)", labelPosition: "left" },
          { label: "SimNPU Prefill (Serial)", intensity: 30.12, gflops: 7943.8, ceiling: "SimNPU-v1 (16.4T / 512 GB/s)", color: "var(--chart-4)", labelPosition: "right" },
          { label: "SimNPU Prefill (Double-Buf)", intensity: 30.12, gflops: 13797.1, ceiling: "SimNPU-v1 (16.4T / 512 GB/s)", color: "var(--chart-3)", labelPosition: "left" },
        ]}
        minIntensity={0.25}
        maxIntensity={256}
        minGflops={32}
        maxGflops={32768}
        caption="RooflineChart with non-overlapping left/right labels and adaptive light/dark palette."
      />

      <TimelineTrace
        id="demo-timeline-trace"
        title="TimelineTrace — Ping/Pong Double-Buffered Tile Schedule"
        description="DMA prefetch overlapping Cube execution across alternating SRAM banks."
        unit="cycles"
        lanes={["DMA", "CUBE"]}
        overlapLanes={["DMA", "CUBE"]}
        events={[
          { name: "Load K0 (Ping)", lane: "DMA", startUs: 0, durationUs: 256, detail: "bank=Ping" },
          { name: "Load K1 (Pong)", lane: "DMA", startUs: 256, durationUs: 256, detail: "bank=Pong" },
          { name: "MMA K0 (Ping)", lane: "CUBE", startUs: 256, durationUs: 256, detail: "4.19M FLOPs" },
          { name: "Load K2 (Ping)", lane: "DMA", startUs: 512, durationUs: 256, detail: "bank=Ping" },
          { name: "MMA K1 (Pong)", lane: "CUBE", startUs: 512, durationUs: 256, detail: "4.19M FLOPs" },
          { name: "Load K3 (Pong)", lane: "DMA", startUs: 768, durationUs: 256, detail: "bank=Pong" },
          { name: "MMA K2 (Ping)", lane: "CUBE", startUs: 768, durationUs: 256, detail: "4.19M FLOPs" },
          { name: "MMA K3 (Pong)", lane: "CUBE", startUs: 1024, durationUs: 256, detail: "4.19M FLOPs" },
          { name: "Store C", lane: "DMA", startUs: 1280, durationUs: 128, detail: "64 KiB SRAM→HBM" },
        ]}
        caption="Interactive swimlane timeline with overlap calculation and per-event inspector."
      />

      <MemoryLayout
        id="demo-memory-2d"
        title="MemoryLayout (2D) — StaticMemoryPlanner SRAM Lifetime Reuse"
        description="Disjoint activation tensors share fixed SRAM byte offsets across graph steps without runtime allocation."
        capacityBytes={512 * 1024}
        alignmentBytes={256}
        stepLabels={["Op 0", "Op 1", "Op 2", "Op 3", "Op 4", "Op 5"]}
        blocks={[
          { name: "Ping A/B", offsetBytes: 0, sizeBytes: 128 * 1024, startStep: 0, endStep: 3, bank: "Ping", note: "Input tile pair for K-tiles 0..3" },
          { name: "Pong A/B", offsetBytes: 128 * 1024, sizeBytes: 128 * 1024, startStep: 1, endStep: 4, bank: "Pong", note: "Double-buffered prefetch bank" },
          { name: "Acc C", offsetBytes: 256 * 1024, sizeBytes: 128 * 1024, startStep: 0, endStep: 6, bank: "Accum", note: "FP32 resident accumulator tile" },
          { name: "RMSNorm Tmp", offsetBytes: 0, sizeBytes: 96 * 1024, startStep: 3, endStep: 5, bank: "Reuse", note: "Reuses freed Ping slot after step 3" },
          { name: "SiLU Out", offsetBytes: 128 * 1024, sizeBytes: 128 * 1024, startStep: 4, endStep: 6, bank: "Reuse", note: "Reuses Pong slot for epilogue output" },
        ]}
        caption="2D lifetime mode confirming 0 overlapping byte conflicts and 256 B burst alignment."
      />

      <MemoryLayout
        id="demo-memory-1d"
        title="MemoryLayout (1D) — Struct Packing & 256 B DMA Alignment"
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
        title="OrderBookDepth — L2 Staircase & Market-Sweep Slippage"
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
        title="CandleChart — Daily Rebar Futures OHLCV + EMA"
        data={CANDLE_DATA}
        overlays={[{ label: "EMA-10", data: CANDLE_EMA }]}
        priceLines={[{ price: 3460, title: "Breakout", dashed: true }]}
        caption="Interactive lightweight-charts canvas adapting background, grid, candles, and overlays to theme."
      />

      <BacktestChart
        id="demo-backtest"
        title="BacktestChart — Strategy Equity vs. Equal-Weight Index"
        labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"]}
        equity={[1.0, 1.03, 1.01, 1.07, 1.12, 1.09, 1.16, 1.21, 1.19, 1.26]}
        benchmark={[1.0, 1.01, 0.99, 1.02, 1.04, 1.01, 1.03, 1.05, 1.04, 1.06]}
        strategyLabel="Trend + Carry"
        benchmarkLabel="Commodity EW"
        caption="Cumulative equity curve paired with synchronized drawdown panel."
      />

      <Chart
        id="demo-chart"
        title="Chart — Multi-Series Latency & 95% Bootstrap Interval"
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
        title="ScatterPlot — Realized Slippage vs. Book Imbalance"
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
        title="Histogram — Tick-to-Order Decision Latency"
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
        title="BoxPlot — Kernel Dispatch Latency by Backend (μs)"
        yLabel="Latency (μs)"
        items={[
          { label: "CPU FP32", lowerWhisker: 120, q1: 148, median: 165, q3: 184, upperWhisker: 215 },
          { label: "CUDA", lowerWhisker: 26, q1: 29, median: 31, q3: 34, upperWhisker: 41 },
          { label: "SimNPU", lowerWhisker: 8, q1: 9, median: 11, q3: 19, upperWhisker: 34 },
        ]}
        caption="Whisker, IQR box, and median markers."
      />

      <Heatmap
        title="Heatmap — Effective Throughput (TFLOP/s) by Tile × Batch"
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
        title="ConfusionMatrix — Hardware Bottleneck Regime Classifier"
        labels={["Memory", "Bubble", "Compute"]}
        values={[
          [46, 3, 1],
          [2, 31, 2],
          [0, 2, 38],
        ]}
        caption="Row-normalized confusion matrix with diagonal accent."
      />

      <MermaidDiagram
        title="MermaidDiagram — Pre-Trade Verification Pipeline"
        wide={true}
        chart={`flowchart LR
          G1["1. Auth & Sync\\nHealthy WAL"] --> G2["2. Contract Spec\\nTick & multiplier"]
          G2 --> G3["3. Price Band\\n10s fresh quote"]
          G3 --> G4["4. Risk & STP\\nGross caps"]
          G4 --> G5["5. WAL Commit\\nfsync before send"]
        `}
        caption="Bespoke warm-paper and warm-carbon Mermaid themes re-rendered on theme switch."
      />

      <ArchitectureDiagram
        title="ArchitectureDiagram — Process Ownership & Failure Isolation"
        direction="LR"
        nodes={[
          { id: "market", label: "Market", group: "Quote Feed · C++20", detail: "Independent quote-only sessions; zero order SDK.", tone: "muted" },
          { id: "warehouse", label: "Warehouse", group: "PIT Store · C++20", detail: "Immutable checksummed datasets; zero credentials.", tone: "default" },
          { id: "lab", label: "Lab", group: "Replay · Python", detail: "Replays pinned PIT data and freezes strategy bundles.", tone: "default" },
          { id: "trading", label: "Trading", group: "Execution · C++20", detail: "One isolated process per account with fsynced WAL.", tone: "accent" },
        ]}
        edges={[
          { from: "market", to: "warehouse", label: "recorded quote feeds" },
          { from: "warehouse", to: "lab", label: "pinned datasets" },
          { from: "lab", to: "trading", label: "frozen strategy bundles" },
        ]}
        caption="Wide 4-stage architectural flow with explicit per-node detail."
      />

      <DecisionTree
        title="DecisionTree — Pre-Trade Spread Guard Triage"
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

      {/* ─── SECTION 3: ACADEMIC & MATHEMATICAL BLOCKS ─── */}
      <H2 id="sec-academic">3. Academic &amp; Mathematical Blocks</H2>

      <MathBlock
        id="demo-eq-roofline"
        tex="P_{\text{attainable}}(I) = \min\!\left(P_{\text{peak}},\; B_{\text{mem}} \cdot I\right)"
        caption="Standalone MathBlock with automatic global equation numbering."
      />

      <EquationGroup
        title="EquationGroup — Double-Buffered Tile Latency Bounds"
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

      <Definition id="demo-def-1" label="1" title="Conservative Gross Exposure Accounting">
        For any instrument <InlineMath tex="i" />, risk capacity counts confirmed exchange positions
        plus in-flight and unconfirmed opening orders without netting unproven fills.
      </Definition>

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
        title="DerivationBlock — Tiled HBM Arithmetic Intensity"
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

      <Algorithm
        id="demo-alg-1"
        label="1"
        title="Crash-Safe WAL Order Dispatch"
        input="Validated order intent o, account journal W"
        output="Terminal broker state or reconciled pending ticket"
        emphasizedSteps={[2, 4]}
        steps={[
          { statement: "Verify all 5 pre-trade risk and freshness gates for o" },
          { statement: "Append Intent(o) to W and call fsync(W)", comment: "durable before network write" },
          { statement: "Transmit limit order ticket to broker trade front" },
          { statement: "On restart, replay W and reconcile unknown tickets against broker snapshot" },
        ]}
        caption="Algorithm pseudocode block with emphasized lines."
      />

      <ExperimentSetup
        title="ExperimentSetup — Hardware & Benchmark Protocol"
        dataset="Synthetic FP32 GEMM (K = N = 1024, M ∈ {1, 8, 128, 512})"
        split="Warmup 20 iters · Timed 200 iters"
        compute="RTX 4060 Ti (CUDA 12.x) + SimNPU-v1 cycle-approximate simulator"
        metrics={["Wall latency (μs)", "Effective AI (FLOP/B)", "GFLOP/s", "DMA/Cube overlap"]}
        settings={[
          { label: "SRAM Budget", value: "2 MiB software-managed scratchpad" },
          { label: "Burst Alignment", value: "256-byte DMA boundary" },
        ]}
        notes="All numerical outputs cross-checked against CPU FP32 golden reference."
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
        title="SourceExcerpt — Pre-Trade Gate Specification"
        source="Asterion Execution Manual, §4.2"
        locator="Gate 4 · STP & Delivery Cutoff"
        date="2026-02"
        transcription="Opening orders are blocked 8 trading days prior to INE delivery month; risk-reducing closes remain exempt."
        note="Shared between live C++ Trading daemon and Python Lab replay engine."
      />

      <EvidenceChain
        title="EvidenceChain — Crash-Recovery Verification"
        items={[
          { stage: "Journal", title: "fsync WAL Intent", detail: "Durable local record before send.", tone: "default" },
          { stage: "Reconcile", title: "Query Broker Snapshot", detail: "Resolve unknown in-flight orders.", tone: "caution" },
          { stage: "Resume", title: "Restore Risk Budget", detail: "Re-enable strategy ticks cleanly.", tone: "success" },
        ]}
        caption="EvidenceChain nodes rendered with adaptive semantic tokens."
      />

      <TaskSpecCard
        title="TaskSpecCard — Futures Execution Replay Environment"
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

      <Bibliography title="Bibliography — References">
        <BibliographyItem
          id="williams-2009"
          label="[1]"
          title="Roofline: An Insightful Visual Performance Model for Multicore Architectures"
          authors={["Samuel Williams", "Andrew Waterman", "David Patterson"]}
          venue="Communications of the ACM"
          year={2009}
          note="Canonical Roofline performance ceiling formulation."
        />
      </Bibliography>

      {/* ─── SECTION 4: QUANTITATIVE & EXPERIMENTAL TABLES ─── */}
      <H2 id="sec-tables">4. Quantitative &amp; Experimental Tables</H2>

      <MetricTable
        title="MetricTable — Decode vs. Prefill GEMM Scaling"
        rowLabel="Backend & Shape"
        metrics={[
          { key: "latencyUs", label: "Latency (μs)", direction: "lower", format: "number" },
          { key: "gflops", label: "Throughput (GF/s)", direction: "higher", format: "number" },
          { key: "overlap", label: "DMA/Cube Overlap", direction: "higher", format: "percent" },
          { key: "regime", label: "Regime" },
        ]}
        rows={[
          { label: "CUDA RTX 4060 Ti · M=1", tag: "measured", values: { latencyUs: 30.57, gflops: 68.6, overlap: "—", regime: "Memory-Bound" } },
          { label: "SimNPU-v1 · M=128 (Serial)", tag: "simulated", values: { latencyUs: 33.79, gflops: 7943.8, overlap: 0, regime: "Bubble-Bound" } },
          { label: "SimNPU-v1 · M=128 (Double-Buf)", tag: "simulated", featured: true, values: { latencyUs: 19.46, gflops: 13797.1, overlap: 0.875, regime: "Near-Ridge" } },
        ]}
        caption="MetricTable with featured row highlight and best-in-column bolding."
      />

      <ReconciliationTable
        title="ReconciliationTable — Post-Close Execution Audit"
        description="Comparing paper replay fills against live broker executions (5 bps drift threshold)."
        referenceLabel="Paper Replay"
        actualLabel="Live Fill"
        priceDecimals={1}
        currencySymbol="¥"
        slippageThresholdBps={5}
        rows={[
          { timestamp: "09:05:01", instrument: "SHFE.rb2701", side: "buy", refPrice: 3412.0, actualPrice: 3413.0, refQty: 6, actualQty: 6, pnlDelta: -60, note: "1 tick adverse on open cross" },
          { timestamp: "10:30:03", instrument: "DCE.i2701", side: "buy", refPrice: 782.5, actualPrice: 787.0, refQty: 4, actualQty: 4, pnlDelta: -1800, note: "Fast break after reopen; 2nd reprice leg" },
          { timestamp: "13:35:01", instrument: "SHFE.ag2702", side: "sell", refPrice: 7640.0, actualPrice: 7638.0, refQty: 4, actualQty: 3, pnlDelta: -90, note: "4th lot clipped by leg timeout" },
          { timestamp: "14:15:02", instrument: "INE.sc2701", side: "buy", refPrice: 546.8, actualPrice: null, refQty: 2, actualQty: 0, pnlDelta: 0, note: "Held back by max_spread_ticks guard" },
        ]}
        caption="ReconciliationTable with KPI strip and status highlights."
      />

      <AblationTable
        title="AblationTable — Runtime Optimization Ablation (M = 128, FP32)"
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
        title="LeaderboardTable — GEMM Kernel Throughput"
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
        title="RegressionTable — Execution Slippage Determinants (OLS, bps)"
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
                  m1: { value: "1.42", annotation: "***", standardError: "0.18" },
                  m2: { value: "1.28", annotation: "***", standardError: "0.16" },
                },
              },
              {
                label: "Order Size / Depth",
                values: {
                  m1: { value: "3.85", annotation: "**", standardError: "1.12" },
                  m2: { value: "3.41", annotation: "**", standardError: "1.04" },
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

      {/* ─── SECTION 5: MEDIA, FIGURES & EMBEDS ─── */}
      <H2 id="sec-media">5. Media, Figures &amp; Embeds</H2>

      <Image
        src="/images/avatar.png"
        alt="Author emblem rendered through Next.js Image pipeline"
        width={180}
        height={180}
        caption="Image + Caption component rendering a local asset via NextImage."
      />

      <Figure id="demo-figure-wide" wide={true}>
        <div className="overflow-hidden border border-[var(--rule)] bg-[var(--surface)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SVG_PANEL_A}
            alt="Wide figure diagram illustrating SRAM Ping/Pong banks"
            className="mx-auto block w-full max-w-[44rem]"
          />
        </div>
        <Caption>
          Figure (wide) + Caption verifying breakout framing and centered caption styling.
        </Caption>
      </Figure>

      <Gallery
        columns={3}
        images={[
          { src: SVG_PANEL_A, alt: "SRAM Ping/Pong banks", caption: "Panel A · SRAM bank partitioning" },
          { src: SVG_PANEL_B, alt: "DMA and Cube overlap", caption: "Panel B · Pipeline overlap profile" },
          { src: SVG_PANEL_C, alt: "Pre-trade WAL gates", caption: "Panel C · Pre-trade WAL sequence" },
        ]}
      />

      <MultiPanelFigure
        title="MultiPanelFigure — Comparative Runtime Surfaces"
        caption="Verifies panel labels, aspect ratios, muted vs. dark tone backgrounds, and notes."
        columns={2}
        panels={[
          {
            label: "A",
            title: "Warm Surface Panel",
            src: SVG_PANEL_B,
            alt: "DMA and Cube overlap on light panel",
            aspect: "video",
            tone: "muted",
            note: "Uses var(--surface) panel framing.",
          },
          {
            label: "B",
            title: "Explicit Dark Panel",
            src: SVG_PANEL_DARK,
            alt: "Dark-tone technical diagram panel",
            aspect: "video",
            tone: "dark",
            note: "Uses dedicated dark backdrop for high-contrast figures.",
          },
        ]}
        footer="Footer metadata slot on MultiPanelFigure."
      />

      <VideoPlayer
        title="VideoPlayer — Chaptered Walkthrough Frame"
        poster={SVG_PANEL_B}
        chapters={[
          { label: "00:00 · Roofline", time: 0 },
          { label: "01:30 · Tiling", time: 90 },
          { label: "03:15 · Ping/Pong", time: 195 },
        ]}
      >
        Chapter pill buttons, panel border, and poster preview in both themes.
      </VideoPlayer>

      <AudioPlayer
        title="AudioPlayer — Engineering Voice Memo"
        subtitle="00:01 · Offline silent WAV verification clip"
        src={SILENT_WAV_DATA_URI}
      >
        <p>Verifies native audio control bar framing, cover placeholder, and muted note copy.</p>
      </AudioPlayer>

      <YouTube videoId="kCc8FmEb1nY" />

      <Tweet
        id="1628832338187636740"
        caption="Tweet embed container and fallback card styled via warm-paper tweet.css tokens."
      />
    </article>
  );
}
