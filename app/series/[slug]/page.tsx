import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts } from "@/utils/server/posts";
import { getSiteUrl } from "@/utils/site-config";
import {
  getPostsForSeries,
  getSeries,
  getSeriesDefinition,
} from "@/utils/series";

type SeriesPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPosts();

  return getSeries(posts).map(series => ({ slug: series.slug }));
}

export async function generateMetadata({
  params,
}: SeriesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPosts();
  const definition = getSeriesDefinition(slug);
  const hasPublishedPosts = getSeries(posts).some(
    series => series.slug === slug
  );

  if (!definition || !hasPublishedPosts) {
    return { title: "Series not found" };
  }

  return {
    title: `${definition.title} · Series`,
    description: definition.description,
    alternates: {
      canonical: getSiteUrl(`/series/${definition.slug}`),
    },
  };
}

export default async function SeriesDetailPage({ params }: SeriesPageProps) {
  const { slug } = await params;
  const posts = await getPosts();
  const definition = getSeriesDefinition(slug);
  const seriesPosts = getPostsForSeries(posts, slug);

  if (!definition || seriesPosts.length === 0) {
    notFound();
  }

  return (
    <section className="mx-auto mb-14 w-full max-w-2xl">
      <header className="pb-6">
        <Link
          href="/series"
          className="text-[13px] text-[var(--ink-muted)] underline-offset-4 transition-colors hover:text-[var(--ink-strong)] hover:underline"
        >
          ← Series
        </Link>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink-strong)]">
            {definition.title}
          </h1>
          <span className="shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
            {seriesPosts.length} {seriesPosts.length === 1 ? "essay" : "essays"}
          </span>
        </div>
        <p className="mt-2 max-w-xl text-[14px] leading-[1.6] text-[var(--ink-muted)]">
          {definition.description}
        </p>
      </header>

      <ol
        className="post-list border-b border-[var(--rule)]"
        aria-label={`${definition.title} articles`}
      >
        {seriesPosts.map((post, index) => (
          <li key={post.id} className="border-t border-[var(--rule)]">
            <Link
              href={`/${post.publishedAt.slice(0, 4)}/${post.id}`}
              className="post-list-item group grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline py-4 transition-opacity duration-150 focus-visible:outline-none"
            >
              <span className="font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-normal leading-[1.45] text-[var(--ink-strong)] decoration-[var(--link-underline)] underline-offset-4 group-hover:underline group-focus-visible:underline">
                  {post.title}
                </span>
                <span className="mt-1.5 block text-[14px] leading-[1.55] text-[var(--ink-muted)]">
                  {post.summary || post.description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
