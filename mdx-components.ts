import type { ComponentType } from "react";

// Site-wide shared primitives
import { A as a } from "@/components/a";

// Prose, typography, code, and structured UI blocks
import { P as p } from "@/components/mdx/prose/p";
import { H1 as h1 } from "@/components/mdx/prose/h1";
import { H2 as h2 } from "@/components/mdx/prose/h2";
import { H3 as h3 } from "@/components/mdx/prose/h3";
import { H4 as h4 } from "@/components/mdx/prose/h4";
import { OL as ol } from "@/components/mdx/prose/ol";
import { UL as ul } from "@/components/mdx/prose/ul";
import { LI as li } from "@/components/mdx/prose/li";
import { HR as hr } from "@/components/mdx/prose/hr";
import { Blockquote as blockquote } from "@/components/mdx/prose/blockquote";
import { Code as code } from "@/components/mdx/prose/code";
import { Snippet } from "@/components/mdx/prose/snippet";
import { Callout } from "@/components/mdx/prose/callout";
import { Steps, Step } from "@/components/mdx/prose/steps";
import { Tabs, Tab } from "@/components/mdx/prose/tabs";
import { Compare } from "@/components/mdx/prose/compare";
import { Timeline, TimelineItem } from "@/components/mdx/prose/timeline";
import {
  Accordion,
  AccordionItem,
} from "@/components/mdx/prose/accordion";
import {
  KeyValueList,
  KeyValueItem,
} from "@/components/mdx/prose/key-value";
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

// Media, figures, galleries, and embeds
import { Image } from "@/components/mdx/media/image";
import { Figure } from "@/components/mdx/media/figure";
import { Caption } from "@/components/mdx/media/caption";
import { Gallery } from "@/components/mdx/media/gallery";
import { MultiPanelFigure } from "@/components/mdx/media/multi-panel-figure";
import { VideoPlayer } from "@/components/mdx/media/video-player";
import { AudioPlayer } from "@/components/mdx/media/audio-player";
import { YouTube } from "@/components/mdx/media/youtube";
import { Tweet } from "@/components/mdx/media/tweet";

// Charts, diagrams, and domain viewers
import { Chart } from "@/components/mdx/charts/chart";
import { BacktestChart } from "@/components/mdx/charts/backtest-chart";
import { CandleChart } from "@/components/mdx/charts/candle-chart";
import { RooflineChart } from "@/components/mdx/charts/roofline-chart";
import { TimelineTrace } from "@/components/mdx/charts/timeline-trace";
import { MemoryLayout } from "@/components/mdx/charts/memory-layout";
import { OrderBookDepth } from "@/components/mdx/charts/order-book-depth";
import { ScatterPlot } from "@/components/mdx/charts/scatter-plot";
import { Histogram } from "@/components/mdx/charts/histogram";
import { BoxPlot } from "@/components/mdx/charts/box-plot";
import { Heatmap } from "@/components/mdx/charts/heatmap";
import { ConfusionMatrix } from "@/components/mdx/charts/confusion-matrix";
import { MermaidDiagram } from "@/components/mdx/charts/mermaid-diagram";
import { ArchitectureDiagram } from "@/components/mdx/charts/architecture-diagram";
import { DecisionTree } from "@/components/mdx/charts/decision-tree";

// Academic, mathematical, archival, and experimental reporting blocks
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
import { AblationTable } from "@/components/mdx/academic/ablation-table";
import { LeaderboardTable } from "@/components/mdx/academic/leaderboard-table";
import { RegressionTable } from "@/components/mdx/academic/regression-table";
import { ReconciliationTable } from "@/components/mdx/academic/reconciliation-table";

export function useMDXComponents(components: {
  [component: string]: ComponentType;
}) {
  return {
    ...components,
    // Base HTML tags used by standard Markdown and MDX output.
    a,
    p,
    h1,
    h2,
    h3,
    h4,
    ol,
    ul,
    li,
    hr,
    code,
    pre: Snippet,
    img: Image,
    blockquote,
    // Prose and UI blocks
    Snippet,
    Callout,
    Steps,
    Step,
    Tabs,
    Tab,
    Compare,
    Timeline,
    TimelineItem,
    Accordion,
    AccordionItem,
    KeyValueList,
    KeyValueItem,
    Diff,
    FileTree,
    TerminalBlock,
    Table,
    THead,
    TBody,
    TR,
    TH,
    TD,
    // Media and embeds
    Image,
    Figure,
    Caption,
    Gallery,
    MultiPanelFigure,
    VideoPlayer,
    AudioPlayer,
    YouTube,
    Tweet,
    // Charts and diagrams
    Chart,
    BacktestChart,
    CandleChart,
    RooflineChart,
    TimelineTrace,
    MemoryLayout,
    OrderBookDepth,
    ScatterPlot,
    Histogram,
    BoxPlot,
    Heatmap,
    ConfusionMatrix,
    MermaidDiagram,
    ArchitectureDiagram,
    DecisionTree,
    // Academic and experimental blocks
    InlineMath,
    MathBlock,
    EquationGroup,
    AutoEquationRef,
    CrossReference,
    Definition,
    TheoremBlock,
    ProofBlock,
    DerivationBlock,
    Algorithm,
    Citation,
    Bibliography,
    BibliographyItem,
    PaperCard,
    SourceExcerpt,
    EvidenceChain,
    TaskSpecCard,
    ExperimentSetup,
    Stats,
    Stat,
    MetricTable,
    AblationTable,
    LeaderboardTable,
    RegressionTable,
    ReconciliationTable,
  };
}
