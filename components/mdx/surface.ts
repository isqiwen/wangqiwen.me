// Shared surface styles keep MDX components restrained and readable. Article
// content uses rules and spacing as its primary structure; controls and media
// may add their own stronger treatment when interaction requires it.
export const mdxPanelClass =
  "my-8 border-y border-[var(--rule)] py-6";

// Gently widens figures and charts on tablet viewports where side rails are
// collapsed, then stays cleanly framed between the symmetric left TOC and
// right metadata rails on >= 1200px viewports.
export const mdxBreakoutClass =
  "md:relative md:left-1/2 md:w-[min(48rem,calc(100vw-3rem))] md:-translate-x-1/2 min-[1200px]:static min-[1200px]:left-auto min-[1200px]:w-full min-[1200px]:translate-x-0";

export const mdxInsetClass =
  "rounded-lg border border-[var(--rule)] bg-[var(--surface)]";

export const mdxDataTableFrameClass =
  "mt-5 overflow-x-auto border-y border-[var(--rule)]";

export const mdxDataTableHeadClass =
  "border-b border-[var(--rule)] text-sm text-[var(--ink-muted)]";

export const mdxMutedTextClass =
  "text-sm leading-relaxed text-[var(--ink-muted)]";

export const mdxSubtleTextClass =
  "text-xs uppercase tracking-[0.3em] text-[var(--ink-muted)]";

export const mdxEmptyStateClass =
  "border border-dashed border-[var(--rule)] bg-[var(--surface)] px-4 py-6 text-sm text-[var(--ink-muted)]";

export function mdxPillButtonClass(active: boolean) {
  return `rounded-full px-4 py-1.5 text-xs font-semibold tracking-[0.18em] transition ${
    active
      ? "bg-[var(--accent)] text-white shadow-sm dark:text-[var(--paper)]"
      : "border border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
  }`;
}

export function clampCount(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(max, Math.max(min, Math.round(value)));
}
