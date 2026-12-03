// Shared surface styles keep MDX components restrained and readable. Article
// content uses rules and spacing as its primary structure; controls and media
// may add their own stronger treatment when interaction requires it.
export const mdxPanelClass =
  "my-8 border-y border-[var(--rule)] py-6";

// Anthropic-style wide breakout: widens charts, diagrams, and multi-column
// tables symmetrically beyond the 40rem prose column into the quiet margins
// below the static top TOC and metadata rails (up to 60rem on desktop).
export const mdxBreakoutClass =
  "md:relative md:left-1/2 md:w-[min(48rem,calc(100vw-3rem))] md:-translate-x-1/2 lg:w-[min(56rem,calc(100vw-6rem))] min-[1200px]:w-[min(60rem,calc(100vw-8rem))]";

// Locks figure titles, descriptions, and captions back to the central 40rem
// reading column so editorial prose aligns cleanly above and below wide visuals.
export const mdxProseColumnClass = "mx-auto w-full max-w-[40rem]";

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
      ? "bg-[var(--accent)] text-[var(--paper)] shadow-sm"
      : "border border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
  }`;
}

export function clampCount(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(max, Math.max(min, Math.round(value)));
}
