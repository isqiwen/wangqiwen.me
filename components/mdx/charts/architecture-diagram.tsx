import {
  mdxBreakoutClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

type ArchitectureNode = {
  id: string;
  label: string;
  group?: string;
  detail?: string;
  tone?: "default" | "accent" | "muted" | "success";
};

type ArchitectureEdge = {
  from: string;
  to: string;
  label?: string;
};

type ArchitectureDiagramProps = {
  id?: string;
  title?: string;
  caption?: string;
  direction?: "LR" | "RL" | "TB" | "TD" | "BT";
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  wide?: boolean;
};

const tones: Record<NonNullable<ArchitectureNode["tone"]>, string> = {
  default: "border-[var(--ink-muted)]",
  accent: "border-[var(--ink-strong)]",
  muted: "border-[var(--rule)]",
  success: "border-[var(--chart-up)]",
};

export function ArchitectureDiagram({
  id,
  title,
  caption,
  direction = "LR",
  nodes,
  edges,
  wide = true,
}: ArchitectureDiagramProps) {
  const orderedNodes = direction === "RL" || direction === "BT" ? [...nodes].reverse() : nodes;
  const horizontal = direction === "LR" || direction === "RL";

  return (
    <figure
      id={id}
      data-reference-kind={id ? "figure" : undefined}
      className={`my-10 scroll-mt-40 font-sans ${wide ? mdxBreakoutClass : ""}`.trim()}
    >
      {title ? (
        <p className={`text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-strong)] ${mdxProseColumnClass}`}>
          {title}
        </p>
      ) : null}
      <div className="mt-4 border-y border-[var(--rule)] py-6">
        <ol
          className={
            horizontal
              ? "grid gap-y-7 md:grid-flow-col md:auto-cols-fr md:gap-x-6 lg:gap-x-8"
              : "grid gap-y-7"
          }
        >
          {orderedNodes.map((node, index) => {
            const nodeIndexById = new Map(orderedNodes.map((n, idx) => [n.id, idx]));
            const outgoing = edges.find(
              edge =>
                edge.from === node.id &&
                (nodeIndexById.get(edge.to) ?? -1) > index
            );
            const incoming = edges.find(
              edge =>
                edge.to === node.id &&
                (nodeIndexById.get(edge.from) ?? Infinity) < index
            );
            const isLast = index === orderedNodes.length - 1;
            const description = node.detail
              ? node.detail
              : incoming?.label
                ? `Receives ${incoming.label}.`
                : outgoing?.label
                  ? `Produces ${outgoing.label}.`
                  : null;

            return (
              <li
                key={node.id}
                className={`relative min-w-0 border-l-2 pl-4 md:border-l-0 md:border-t-2 md:pl-0 md:pt-4 ${
                  tones[node.tone ?? "default"]
                }`}
              >
                {!isLast && horizontal ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-[-1.45rem] top-[-0.45rem] z-10 hidden items-center text-[var(--ink-subtle)] md:flex lg:right-[-1.85rem]"
                  >
                    <span className="h-px w-4 bg-current lg:w-5" />
                    <span className="ml-[-1px] text-xs leading-none">▶</span>
                  </span>
                ) : null}
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-subtle)] [overflow-wrap:anywhere]">
                  {String(index + 1).padStart(2, "0")}
                  {node.group ? ` · ${node.group}` : null}
                </p>
                <p className="mt-2 text-[15px] font-semibold leading-6 tracking-[-0.01em] text-[var(--ink-strong)] [overflow-wrap:anywhere]">
                  {node.label}
                </p>
                {description ? (
                  <p className={`mt-2 text-[13.5px] leading-[1.55] ${mdxMutedTextClass}`}>
                    {description}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
      {caption ? (
        <figcaption className={`mt-4 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>{caption}</figcaption>
      ) : null}
    </figure>
  );
}
