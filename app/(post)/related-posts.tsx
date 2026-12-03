import Link from "next/link";
import type { Post } from "@/utils/server/posts";
import { getRelatedPosts } from "@/utils/topics";

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatShortDate(isoDate: string) {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return isoDate.slice(0, 4);
  }

  const parsed = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  );
  return Number.isNaN(parsed.getTime())
    ? isoDate.slice(0, 4)
    : SHORT_DATE_FORMATTER.format(parsed);
}

export function RelatedPosts({ post, posts }: { post: Post; posts: Post[] }) {
  const relatedPosts = getRelatedPosts(post, posts);

  if (relatedPosts.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 pt-2" aria-label="Related writing">
      <h2 className="mb-3 text-[14px] font-normal text-[var(--ink-muted)]">
        Related writing
      </h2>

      <ul className="post-list border-b border-[var(--rule)]">
        {relatedPosts.map(({ post: related }) => (
          <li key={related.id} className="border-t border-[var(--rule)]">
            <Link
              href={`/${related.publishedAt.slice(0, 4)}/${related.id}`}
              className="post-list-item group flex items-baseline justify-between gap-4 py-3.5 transition-opacity duration-150 focus-visible:outline-none"
            >
              <span className="text-[15px] font-normal text-[var(--ink-strong)] decoration-[var(--link-underline)] underline-offset-4 group-hover:underline group-focus-visible:underline">
                {related.title}
              </span>
              <time
                dateTime={related.publishedAt}
                className="shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]"
              >
                {formatShortDate(related.publishedAt)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
