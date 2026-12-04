import { ArticleSearch } from "./article-search";
import { getPosts } from "@/utils/server/posts";
import { ThemeToggle } from "./themes/theme-toggle";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { getFollowLabel, getNavigationLinks, siteConfig } from "@/utils/site-config";

export async function Header() {
  const navigationLinks = getNavigationLinks();
  const followLabel = getFollowLabel();
  const articles = (await getPosts()).map(post => ({
    id: post.id,
    title: post.title,
    description: post.description,
    summary: post.summary,
    tags: post.tags,
    publishedAt: post.publishedAt,
  }));

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--paper)]">
      <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 md:grid md:h-20 md:grid-cols-[1fr_auto_1fr] md:px-12 xl:px-14">
        <NavLinks items={navigationLinks} />

        <div className="order-1 md:order-none md:justify-self-center">
          <Logo />
        </div>

        <div className="order-3 flex items-center gap-1.5 text-[13px] md:order-none md:gap-2 md:justify-self-end">
          {siteConfig.social.primary.url ? (
            <a
              href={siteConfig.social.primary.url}
              target="_blank"
              rel="noreferrer"
              aria-label={followLabel}
              title={followLabel}
              className="hidden items-center gap-1 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3.5 py-1.5 text-[var(--ink)] transition-colors hover:border-[var(--rule)] hover:bg-[var(--surface)] hover:text-[var(--ink-strong)] sm:inline-flex"
            >
              <span>{followLabel}</span>
              <span aria-hidden="true" className="text-[10px] opacity-60">
                ↗
              </span>
            </a>
          ) : null}
          <ArticleSearch articles={articles} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
