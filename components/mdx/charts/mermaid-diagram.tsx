"use client";

import { useEffect, useId, useState } from "react";
import {
  mdxBreakoutClass,
  mdxEmptyStateClass,
  mdxMutedTextClass,
  mdxProseColumnClass,
} from "../surface";

type MermaidTheme = "default" | "neutral" | "forest" | "dark";

type MermaidDiagramProps = {
  id?: string;
  chart: string;
  title?: string;
  caption?: string;
  theme?: MermaidTheme;
  wide?: boolean;
};

let mermaidQueue: Promise<void> = Promise.resolve();

function enqueueMermaidRender<T>(task: () => Promise<T>): Promise<T> {
  const result = mermaidQueue.then(task, task);
  mermaidQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export function MermaidDiagram({
  id,
  chart,
  title,
  caption,
  theme,
  wide = true,
}: MermaidDiagramProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const diagramId = useId().replace(/:/g, "");

  useEffect(() => {
    if (theme) return;
    const syncDark = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    syncDark();

    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [theme]);

  const resolvedTheme: MermaidTheme = theme ?? (isDark ? "dark" : "neutral");

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        const renderedSvg = await enqueueMermaidRender(async () => {
          const mermaid = (await import("mermaid")).default;
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: resolvedTheme,
            fontFamily: "Inter, sans-serif",
          });

          const { svg: output } = await mermaid.render(
            `mdx-mermaid-${diagramId}-${resolvedTheme}`,
            chart.trim(),
          );
          return output;
        });

        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (cause) {
        if (!cancelled) {
          setSvg(null);
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to render this Mermaid diagram.",
          );
        }
      }
    }

    void renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [chart, diagramId, resolvedTheme]);

  return (
    <figure
      id={id}
      data-reference-kind={id ? "figure" : undefined}
      className={`my-10 scroll-mt-40 font-sans ${wide ? mdxBreakoutClass : ""}`.trim()}
    >
      {title ? (
        <div className={`mb-4 ${mdxProseColumnClass}`}>
          <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-strong)]">
            {title}
          </p>
        </div>
      ) : null}

      <div className="mt-4 border-y border-[var(--rule)] px-4 py-5 sm:px-5">
        {svg ? (
          <div
            className="mdx-mermaid"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : error ? (
          <div className={mdxEmptyStateClass}>
            <p className="font-semibold text-[var(--ink-strong)]">
              Mermaid render failed
            </p>
            <p className="mt-2">{error}</p>
            <pre className="mt-4 overflow-x-auto border border-[var(--code-border)] bg-[var(--code-bg)] px-4 py-3 text-xs text-[var(--code-text)]">
              {chart}
            </pre>
          </div>
        ) : (
          <div className={mdxEmptyStateClass}>Rendering diagram...</div>
        )}
      </div>
      {caption ? <figcaption className={`mt-4 ${mdxProseColumnClass} ${mdxMutedTextClass}`}>{caption}</figcaption> : null}
    </figure>
  );
}
