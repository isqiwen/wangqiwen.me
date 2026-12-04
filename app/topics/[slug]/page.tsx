import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts } from "@/utils/server/posts";
import { Posts } from "@/app/posts";
import { getSiteUrl } from "@/utils/site-config";
import { getPostsForTopic, getTopics } from "@/utils/topics";

type TopicPageProps = {
  params: Promise<{ slug: string }>;
};

// Every topic with a published article is known when the site is built.
export const dynamicParams = false;

export async function generateStaticParams() {
  return getTopics(await getPosts()).map(topic => ({ slug: topic.slug }));
}

export async function generateMetadata({
  params,
}: TopicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPosts();
  const topic = getTopics(posts).find(item => item.slug === slug);

  if (!topic) {
    return { title: "Topic not found" };
  }

  return {
    title: `${topic.name} · Topics`,
    description: `Articles about ${topic.name}.`,
    alternates: {
      canonical: getSiteUrl(`/topics/${topic.slug}`),
    },
  };
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { slug } = await params;
  const posts = await getPosts();
  const topic = getTopics(posts).find(item => item.slug === slug);

  if (!topic) {
    notFound();
  }

  const topicPosts = getPostsForTopic(posts, topic.slug);

  return (
    <section className="mx-auto mb-14 w-full max-w-2xl">
      <header className="pb-6">
        <Link
          href="/topics"
          className="text-[13px] text-[var(--ink-muted)] underline-offset-4 transition-colors hover:text-[var(--ink-strong)] hover:underline"
        >
          ← Topics
        </Link>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink-strong)]">
            {topic.name}
          </h1>
          <span className="shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
            {topicPosts.length} {topicPosts.length === 1 ? "essay" : "essays"}
          </span>
        </div>
      </header>

      <Posts posts={topicPosts} as="div" className="mt-2 text-[15px]" />
    </section>
  );
}
