"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  searchArticles,
  type SearchableArticle,
} from "@/utils/article-search";

type ArticleSearchProps = {
  articles: SearchableArticle[];
};

const MAX_RESULTS = 8;

export function ArticleSearch({ articles }: ArticleSearchProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(
    () => searchArticles(articles, query).slice(0, MAX_RESULTS),
    [articles, query],
  );

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(0);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen(true);
      }

      if (event.key === "Escape" && isOpen) {
        close();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex(current => (current + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(current => (current - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      const target = results[activeIndex];
      if (target) {
        event.preventDefault();
        close();
        router.push(`/${target.publishedAt.slice(0, 4)}/${target.id}`);
      }
    }
  }

  const activeArticle = results[activeIndex];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--ink-muted)] transition-colors hover:border-[var(--rule)] hover:bg-[var(--surface)] hover:text-[var(--ink-strong)]"
        aria-label="Search articles"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        title="Search articles (⌘/Ctrl + K)"
      >
        <SearchIcon />
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[15vh] backdrop-blur-[2px] dark:bg-black/60"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              close();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Search articles"
            className="w-full max-w-xl overflow-hidden rounded-lg border border-[var(--rule)] bg-[var(--paper)] shadow-2xl"
          >
            <label htmlFor="article-search" className="sr-only">
              Search articles
            </label>
            <div className="flex items-center border-b border-[var(--rule)] px-3">
              <SearchIcon className="shrink-0 text-[var(--ink-muted)]" />
              <input
                ref={inputRef}
                id="article-search"
                role="combobox"
                aria-expanded={true}
                aria-controls="article-search-results"
                aria-activedescendant={
                  activeArticle ? `search-result-${activeArticle.id}` : undefined
                }
                value={query}
                onChange={event => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search articles by title, summary, or tag"
                autoComplete="off"
                spellCheck={false}
                className="h-14 w-full bg-transparent px-3 text-sm text-[var(--ink-strong)] outline-none placeholder:text-[var(--ink-muted)]"
              />
              <button
                type="button"
                onClick={close}
                className="rounded p-2 text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-strong)]"
                aria-label="Close search"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length > 0 ? (
                <ul
                  id="article-search-results"
                  role="listbox"
                  aria-label="Search results"
                >
                  {results.map((article, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <li
                        key={article.id}
                        id={`search-result-${article.id}`}
                        role="option"
                        aria-selected={isActive}
                      >
                        <Link
                          href={`/${article.publishedAt.slice(0, 4)}/${article.id}`}
                          onClick={close}
                          onMouseEnter={() => setActiveIndex(index)}
                          className={`block rounded-md px-3 py-3 transition-colors focus:outline-none ${
                            isActive
                              ? "bg-[var(--accent-soft)]"
                              : "hover:bg-[var(--surface-hover)] focus:bg-[var(--surface-hover)]"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-4">
                            <span
                              className={`font-medium ${
                                isActive
                                  ? "text-[var(--accent)]"
                                  : "text-[var(--ink-strong)]"
                              }`}
                            >
                              {article.title}
                            </span>
                            <time className="shrink-0 text-xs tabular-nums text-[var(--ink-muted)]">
                              {article.publishedAt.slice(0, 4)}
                            </time>
                          </div>
                          {article.summary || article.description ? (
                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--ink-muted)]">
                              {article.summary || article.description}
                            </p>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-3 py-8 text-center text-sm text-[var(--ink-muted)]">
                  No matching articles.
                </p>
              )}
            </div>

            <p className="border-t border-[var(--rule)] px-4 py-2 text-xs text-[var(--ink-muted)]">
              Search runs locally. Use ↑↓ to navigate, Enter to open, Esc to close.
            </p>
          </section>
        </div>
      ) : null}
    </>
  );
}

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={className}
    >
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}
