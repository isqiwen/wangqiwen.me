import Link from "next/link";
import type { Post } from "@/utils/server/posts";
import { PostViews } from "@/app/(post)/post-views";
import { uiCopy } from "@/utils/ui-copy";
import { getTopicSlug } from "@/utils/topics";
import { getSeriesContext } from "@/utils/series";

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function Header({ post }: { post: Post }) {
  return (
    <header className="pb-12 pt-6 text-center md:pb-16 md:pt-10">
      <h1 className="mx-auto max-w-3xl text-[30px] font-bold leading-[1.14] tracking-[-0.03em] text-[var(--ink-strong)] [text-wrap:balance] sm:text-[38px]">
        {post.title}
      </h1>
    </header>
  );
}

export function ArticleMeta({
  post,
  posts,
}: {
  post: Post;
  posts: Post[];
}) {
  const seriesContext = getSeriesContext(post, posts);
  const readingTime = formatReadingTime(
    post.readingTimeMinutes,
    uiCopy.post.readingTime
  );

  return (
    <aside
      className="mb-8 w-full self-start min-[1200px]:col-start-3 min-[1200px]:row-start-1 min-[1200px]:mb-0"
      aria-label="Article metadata"
    >
      <dl className="text-[14px] leading-[1.43]">
        <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-2 border-t border-[var(--rule)] py-3">
          <dt className="font-normal text-[var(--ink-strong)]">Published</dt>
          <dd className="tabular-nums text-[var(--ink-muted)]">
            <time dateTime={post.publishedAt}>
              {formatShortDate(post.publishedAt, post.date)}
            </time>
          </dd>
        </div>

        {post.updatedAt ? (
          <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-2 border-t border-[var(--rule)] py-3">
            <dt className="font-normal text-[var(--ink-strong)]">Updated</dt>
            <dd className="tabular-nums text-[var(--ink-muted)]">
              <time dateTime={post.updatedAt}>
                {formatShortDate(post.updatedAt, post.updatedAt)}
              </time>
            </dd>
          </div>
        ) : null}

        <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-2 border-t border-[var(--rule)] py-3">
          <dt className="font-normal text-[var(--ink-strong)]">Reading</dt>
          <dd className="tabular-nums text-[var(--ink-muted)]">
            <span>{readingTime}</span>
            <PostViews id={post.id} prefix=" · " className="" />
          </dd>
        </div>

        {seriesContext ? (
          <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-2 border-t border-[var(--rule)] py-3">
            <dt className="font-normal text-[var(--ink-strong)]">Series</dt>
            <dd className="text-[var(--ink-muted)]">
              <Link
                href={`/series/${seriesContext.definition.slug}`}
                className="underline-offset-4 transition-colors hover:text-[var(--ink-strong)] hover:underline"
              >
                {seriesContext.definition.title}
              </Link>
            </dd>
          </div>
        ) : null}

        {post.tags.length > 0 ? (
          <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-2 border-t border-[var(--rule)] py-3">
            <dt className="font-normal text-[var(--ink-strong)]">Topics</dt>
            <dd>
              <ul className="space-y-2.5 text-[var(--ink-muted)]">
                {post.tags.map(tag => (
                  <li key={tag}>
                    <Link
                      href={`/topics/${getTopicSlug(tag)}`}
                      className="underline-offset-4 transition-colors hover:text-[var(--ink-strong)] hover:underline"
                    >
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ) : null}
      </dl>
    </aside>
  );
}

function formatShortDate(isoDate: string, fallback: string) {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return fallback;
  }

  const parsed = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  );
  return Number.isNaN(parsed.getTime())
    ? fallback
    : SHORT_DATE_FORMATTER.format(parsed);
}

function formatReadingTime(value: number, label: string) {
  const minutes = Math.max(1, Math.round(value || 1));
  return `${minutes} ${label}`;
}
