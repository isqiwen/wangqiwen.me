import type { Metadata } from "next";
import Link from "next/link";
import { getPosts } from "@/utils/server/posts";
import { getSiteUrl } from "@/utils/site-config";
import { getSeries } from "@/utils/series";


export const metadata: Metadata = {
  title: "Series",
  description: "Browse multi-part writing in its intended reading order.",
  alternates: {
    canonical: getSiteUrl("/series"),
  },
};

export default async function SeriesPage() {
  const posts = await getPosts();
  const series = getSeries(posts);

  return (
    <section className="mx-auto mb-14 w-full max-w-2xl">
      <header className="pb-6">
        <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[var(--ink-strong)]">
          Series
        </h1>
      </header>

      {series.length > 0 ? (
        <ul className="post-list" aria-label="Series">
          {series.map(definition => (
            <li key={definition.slug} className="border-t border-[var(--rule)]">
              <Link
                href={`/series/${definition.slug}`}
                className="post-list-item block py-5 transition-opacity duration-150 focus-visible:underline focus-visible:outline-none"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-[15px] font-normal leading-[1.45] text-[var(--ink-strong)]">
                    {definition.title}
                  </h2>
                  <span className="shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
                    {definition.count}{" "}
                    {definition.count === 1 ? "article" : "articles"}
                  </span>
                </div>
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--ink-muted)]">
                  {definition.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-[var(--rule)] py-8 text-[14px] text-[var(--ink-muted)]">
          No published series yet.
        </p>
      )}
    </section>
  );
}
