import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostByRoute, getPosts } from "@/utils/server/posts";
import { ArticleMeta, Header } from "@/app/(post)/header";
import { RelatedPosts } from "@/app/(post)/related-posts";
import { EquationNumbering } from "@/components/mdx/academic/equation-numbering";
import { TableOfContents } from "@/components/mdx/prose/table-of-contents";
import { getSiteUrl, siteConfig } from "@/utils/site-config";
import { canPreviewDrafts } from "@/utils/server/draft-preview";
import { getArticleComponent } from "@/content/posts/post-registry";

// Only the routes that generateStaticParams lists exist. In production those
// are the published articles, so a draft, an archived article or an unknown
// path is a 404 that is neither rendered nor cached. Local development also
// lists drafts so unfinished articles can be previewed with `pnpm dev`.
export const dynamicParams = false;

type ArticlePageProps = {
  params: Promise<{
    year: string;
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const posts = await getPosts({ includeDrafts: canPreviewDrafts() });

  return posts.map(post => ({
    year: post.publishedAt.slice(0, 4),
    slug: post.id,
  }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { year, slug } = await params;
  const post = await getPostByRoute(year, slug, {
    includeDrafts: canPreviewDrafts(),
  });

  if (!post) {
    return {};
  }

  const url = getSiteUrl(`/${year}/${slug}`);
  const imageUrl = getSiteUrl(`/${year}/${slug}/opengraph-image`);
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? undefined,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${post.title} · ${siteConfig.site.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [imageUrl],
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { year, slug } = await params;
  const includeDrafts = canPreviewDrafts();
  const [post, posts, Article] = await Promise.all([
    getPostByRoute(year, slug, { includeDrafts }),
    getPosts({ includeDrafts }),
    getArticleComponent(year, slug),
  ]);

  if (!post || !Article) {
    notFound();
  }

  const articleUrl = getSiteUrl(`/${year}/${slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    author: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.site.url,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.site.name,
      url: siteConfig.site.url,
    },
    mainEntityOfPage: articleUrl,
    image: getSiteUrl(`/${year}/${slug}/opengraph-image`),
    keywords: post.tags.join(", "),
  };

  return (
    <article
      className="mx-auto mb-14 w-full max-w-2xl text-[var(--ink)] min-[1200px]:max-w-none"
      data-equation-root="true"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <EquationNumbering />

      <Header post={post} />

      <div className="min-[1200px]:grid min-[1200px]:grid-cols-[minmax(15.5rem,16.75rem)_minmax(0,40rem)_minmax(15.5rem,16.75rem)] min-[1200px]:items-start min-[1200px]:justify-between min-[1200px]:gap-x-12">
        <ArticleMeta post={post} posts={posts} />

        <TableOfContents />

        <div className="min-w-0 min-[1200px]:col-start-2 min-[1200px]:row-start-1">
          <div
            className="post-prose [&>*:first-child]:mt-0"
            data-post-content="true"
          >
            <Article />
          </div>
          <RelatedPosts post={post} posts={posts} />
        </div>
      </div>
    </article>
  );
}
