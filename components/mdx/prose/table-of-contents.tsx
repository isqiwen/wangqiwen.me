"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { uiCopy } from "@/utils/ui-copy";

type TableOfContentsItem = {
  id: string;
  title: string;
};

type NumberedTocItem = TableOfContentsItem & {
  number: string;
  sectionNumber: string;
};

const HEADING_SELECTOR = "h2[id]";
const HEADER_HEIGHT_PX = 80;
const ACTIVE_HEADING_OFFSET = 176;
const CONTENT_END_THRESHOLD = 2;

export function TableOfContents() {
  const pathname = usePathname();
  const inlineRailRef = useRef<HTMLElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const desktopBarRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<TableOfContentsItem[]>([]);
  const [activeId, setActiveId] = useState("");
  const [mounted, setMounted] = useState(false);
  const [showFloatingBar, setShowFloatingBar] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const mobilePanelId = useId();
  const desktopPanelId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDesktopOpen(false);

    const frame = requestAnimationFrame(() => {
      const root = document.querySelector<HTMLElement>("[data-post-content]");
      if (!root) {
        setItems([]);
        return;
      }

      const nextItems = Array.from(
        root.querySelectorAll<HTMLHeadingElement>(HEADING_SELECTOR)
      ).map(heading => ({
        id: heading.id,
        title:
          heading.dataset.headingTitle ||
          heading.textContent?.replace(/^#/, "").trim() ||
          heading.id,
      }));

      setItems(nextItems);
      setActiveId(nextItems[0]?.id ?? "");
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (items.length === 0) {
      return;
    }

    let frame = 0;

    const updateScrollState = () => {
      frame = 0;
      let nextActiveId = items[0].id;
      const content = document.querySelector<HTMLElement>(
        "[data-post-content]"
      );
      const hasReachedContentEnd =
        content !== null &&
        content.getBoundingClientRect().bottom <=
          window.innerHeight + CONTENT_END_THRESHOLD;

      if (hasReachedContentEnd) {
        nextActiveId = items[items.length - 1].id;
      } else {
        for (const item of items) {
          const heading = document.getElementById(item.id);
          if (
            heading &&
            heading.getBoundingClientRect().top <= ACTIVE_HEADING_OFFSET
          ) {
            nextActiveId = item.id;
          } else {
            break;
          }
        }
      }

      setActiveId(currentId =>
        currentId === nextActiveId ? currentId : nextActiveId
      );

      const inlineRail = inlineRailRef.current;
      if (inlineRail) {
        const rect = inlineRail.getBoundingClientRect();
        const isRailVisible = rect.width > 0 && rect.height > 0;
        const pastRail = isRailVisible && rect.bottom <= HEADER_HEIGHT_PX;
        setShowFloatingBar(current => {
          if (current && !pastRail) {
            setDesktopOpen(false);
          }
          return pastRail;
        });
      }
    };

    const scheduleUpdate = () => {
      if (!frame) {
        frame = requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    const settledTimer = window.setTimeout(scheduleUpdate, 120);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);

    return () => {
      window.clearTimeout(settledTimer);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [items]);

  useEffect(() => {
    if (!mobileOpen && !desktopOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setDesktopOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        mobileOpen &&
        mobileBarRef.current &&
        !mobileBarRef.current.contains(target)
      ) {
        setMobileOpen(false);
      }
      if (
        desktopOpen &&
        desktopBarRef.current &&
        !desktopBarRef.current.contains(target)
      ) {
        setDesktopOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [mobileOpen, desktopOpen]);

  const numberedItems = useMemo<NumberedTocItem[]>(() => {
    return items.map((item, index) => {
      const label = String(index + 1).padStart(2, "0");
      return { ...item, number: label, sectionNumber: label };
    });
  }, [items]);

  if (numberedItems.length === 0) {
    return null;
  }

  const activeItem =
    numberedItems.find(item => item.id === activeId) ?? numberedItems[0];

  return (
    <>
      {/* Mobile / tablet (< 1200px): Anthropic sticky collapsible section bar docked below header */}
      <div
        ref={mobileBarRef}
        className={`sticky top-16 z-30 -mx-4 mb-8 border-y border-[var(--rule)] bg-[var(--paper-translucent)] backdrop-blur-md transition-shadow duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] sm:-mx-6 md:top-20 md:mx-0 min-[1200px]:hidden ${
          mobileOpen ? "shadow-[0_14px_34px_-18px_rgba(20,20,19,0.16)]" : ""
        }`}
      >
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={mobilePanelId}
          onClick={() => setMobileOpen(open => !open)}
          className="flex h-14 w-full items-center justify-between gap-4 px-4 text-left text-[14px] leading-[1.43] text-[var(--ink-strong)] sm:px-6 md:px-0"
        >
          <span className="flex min-w-0 items-baseline">
            <span className="w-8 shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
              {activeItem.sectionNumber}
            </span>
            <span className="truncate font-normal">{activeItem.title}</span>
          </span>
          <ChevronIcon open={mobileOpen} />
        </button>

        <div
          id={mobilePanelId}
          aria-hidden={!mobileOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            mobileOpen
              ? "grid-rows-[1fr] opacity-100"
              : "pointer-events-none grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <nav
              aria-label={uiCopy.post.tableOfContents}
              className={`max-h-[65vh] overflow-y-auto border-t border-[var(--rule)] bg-[var(--paper)] px-4 py-1.5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] sm:px-6 md:px-0 ${
                mobileOpen ? "translate-y-0" : "-translate-y-2"
              }`}
            >
              <TocList
                items={numberedItems}
                activeId={activeId}
                onSelect={() => setMobileOpen(false)}
                firstBorderless
                tabIndex={mobileOpen ? 0 : -1}
              />
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop (>= 1200px) opening left rail: static numbered horizontal-ruled list */}
      <aside
        ref={inlineRailRef}
        className="col-start-1 row-start-1 hidden w-full self-start min-[1200px]:block"
        aria-label={uiCopy.post.tableOfContents}
      >
        <nav>
          <TocList items={numberedItems} activeId={activeId} />
        </nav>
      </aside>

      {/* Desktop (>= 1200px) scrolled state: portaled to body, docked cleanly below the sticky header */}
      {mounted
        ? createPortal(
            <div
              ref={desktopBarRef}
              aria-hidden={!showFloatingBar}
              className={`fixed inset-x-0 top-16 z-30 hidden border-y border-[var(--rule)] bg-[var(--paper-translucent)] backdrop-blur-md transition-[opacity,transform,box-shadow] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] md:top-20 min-[1200px]:block ${
                showFloatingBar
                  ? "pointer-events-auto translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-1.5 opacity-0"
              } ${
                desktopOpen
                  ? "shadow-[0_14px_34px_-18px_rgba(20,20,19,0.16)]"
                  : ""
              }`}
            >
              <div className="w-full px-12 xl:px-14">
                <button
                  type="button"
                  tabIndex={showFloatingBar ? 0 : -1}
                  aria-expanded={desktopOpen}
                  aria-controls={desktopPanelId}
                  onClick={() => setDesktopOpen(open => !open)}
                  className="flex h-14 w-full items-center justify-between gap-6 text-left text-[14px] leading-[1.43] text-[var(--ink-strong)] transition-colors hover:text-[var(--ink-strong)]"
                >
                  <span className="flex min-w-0 items-baseline">
                    <span className="w-8 shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
                      {activeItem.sectionNumber}
                    </span>
                    <span className="truncate font-normal">
                      {activeItem.title}
                    </span>
                  </span>
                  <ChevronIcon open={desktopOpen} />
                </button>
              </div>

              <div
                id={desktopPanelId}
                aria-hidden={!desktopOpen}
                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  desktopOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "pointer-events-none grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <nav
                    aria-label={uiCopy.post.tableOfContents}
                    className={`max-h-[70vh] overflow-y-auto border-t border-[var(--rule)] bg-[var(--paper)] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      desktopOpen ? "translate-y-0" : "-translate-y-2"
                    }`}
                  >
                    <div className="w-full px-12 py-2 xl:px-14">
                      <TocList
                        items={numberedItems}
                        activeId={activeId}
                        onSelect={() => setDesktopOpen(false)}
                        firstBorderless
                        tabIndex={showFloatingBar && desktopOpen ? 0 : -1}
                      />
                    </div>
                  </nav>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

function TocList({
  items,
  activeId,
  onSelect,
  firstBorderless = false,
  tabIndex,
}: {
  items: NumberedTocItem[];
  activeId: string;
  onSelect?: () => void;
  firstBorderless?: boolean;
  tabIndex?: number;
}) {
  return (
    <ol>
      {items.map((item, index) => {
        const isActive = item.id === activeId;
        const showTopBorder = !(firstBorderless && index === 0);

        return (
          <li
            key={`${item.id}-${index}`}
            className={showTopBorder ? "border-t border-[var(--rule)]" : ""}
          >
            <a
              aria-current={isActive ? "location" : undefined}
              tabIndex={tabIndex}
              onClick={onSelect}
              className={`group grid grid-cols-[2rem_minmax(0,1fr)] items-baseline py-3 text-[14px] leading-[1.43] transition-colors ${
                isActive
                  ? "font-medium text-[var(--ink-strong)]"
                  : "font-normal text-[var(--ink-subtle)] hover:text-[var(--ink)]"
              }`}
              href={`#${item.id}`}
            >
              <span
                className={`font-mono text-[13px] tabular-nums transition-colors ${
                  isActive
                    ? "font-medium text-[var(--ink-strong)]"
                    : "text-[var(--ink-subtle)] group-hover:text-[var(--ink-muted)]"
                }`}
              >
                {item.number}
              </span>
              <span>{item.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 text-[var(--ink-muted)] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
        open ? "rotate-180" : ""
      }`}
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}
