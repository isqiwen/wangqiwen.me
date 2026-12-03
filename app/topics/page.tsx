import type { Metadata } from "next";
import Link from "next/link";
import { getPosts } from "@/utils/server/posts";
import { getSiteUrl } from "@/utils/site-config";
import { getTopics } from "@/utils/topics";

export const metadata: Metadata = {
  title: "Topics",
  description: "Browse writing by topic.",
  alternates: {
    canonical: getSiteUrl("/topics"),
  },
};

export default async function TopicsPage() {
  const posts = await getPosts();
  const topics = getTopics(posts);

  return (
    <section className="mx-auto mb-14 w-full max-w-2xl">
      <header className="pb-6">
        <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[var(--ink-strong)]">
          Topics
        </h1>
      </header>

      {topics.length > 0 ? (
        <ul className="post-list" aria-label="Topics">
          {topics.map(topic => (
            <li key={topic.slug} className="border-t border-[var(--rule)]">
              <Link
                href={`/topics/${topic.slug}`}
                className="post-list-item flex items-baseline justify-between gap-4 py-3.5 transition-opacity duration-150 focus-visible:underline focus-visible:outline-none"
              >
                <span className="text-[15px] font-normal leading-[1.45] text-[var(--ink-strong)]">
                  {topic.name}
                </span>
                <span className="shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
                  {topic.count} {topic.count === 1 ? "article" : "articles"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-[var(--rule)] py-8 text-[14px] text-[var(--ink-muted)]">
          No published topics yet.
        </p>
      )}
    </section>
  );
}
