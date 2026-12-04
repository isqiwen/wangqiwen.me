import type { Metadata } from "next";
import Link from "next/link";
import { A } from "@/components/a";
import { getPosts } from "@/utils/server/posts";
import {
  getAboutContent,
  getAuthorName,
  getPrimarySocialHandle,
  siteConfig,
} from "@/utils/site-config";

type ShowcaseItem = {
  title: string;
  href?: string;
  description: string;
  external?: boolean;
};

export function buildAboutMetadata(): Metadata {
  const about = getAboutContent();
  const fullTitle = `${about.title} · ${siteConfig.site.name}`;

  return {
    title: about.title,
    description: about.description,
    openGraph: {
      title: fullTitle,
      description: about.description,
      images: [{ url: "/about/opengraph-image" }],
    },
  };
}

export async function AboutPage() {
  const about = getAboutContent();
  const authorName = getAuthorName();
  const primaryHandle = getPrimarySocialHandle();
  const posts = await getPosts();

  const projectItems: ShowcaseItem[] = about.projects;
  const writingItems: ShowcaseItem[] = [
    ...posts.slice(0, 2).map(post => ({
      title: post.title,
      href: `/${post.publishedAt.slice(0, 4)}/${post.id}`,
      description: post.summary || post.description,
    })),
    {
      title: "All writing",
      href: "/",
      description:
        "Essays on quantitative research, trading systems, and heterogeneous computing.",
    },
  ];

  const columns: Array<{ heading: string; items: ShowcaseItem[] }> = [
    { heading: "Projects", items: projectItems },
    { heading: "Writing", items: writingItems },
  ];

  return (
    <article className="mx-auto mb-14 w-full max-w-2xl text-[15px] leading-[1.72] text-[var(--ink)]">
      {/* Intro block — Paco.me cadence */}
      <header className="space-y-4">
        <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--ink-strong)]">
          {authorName}
        </h1>

        {about.intro[0] ? (
          <p className="[text-wrap:pretty]">
            <em className="font-serif text-[16px] italic text-[var(--ink-strong)]">
              {about.leadItalic}
            </em>
            . {about.intro[0]}
          </p>
        ) : null}

        {about.intro.slice(1).map(paragraph => (
          <p key={paragraph} className="[text-wrap:pretty]">
            {paragraph}
          </p>
        ))}
      </header>

      {/* Two-column showcase stack — Projects / Writing */}
      <section
        aria-label="Selected projects and writing"
        className="mt-14 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2"
      >
        {columns.map(column => (
          <div key={column.heading} className="min-w-0">
            <h2 className="mb-5 text-[14px] font-normal text-[var(--ink-muted)]">
              {column.heading}
            </h2>

            <ul className="space-y-6">
              {column.items.map(item => (
                <li
                  key={`${column.heading}-${item.title}`}
                  className="min-h-[4.25rem]"
                >
                  <div className="flex items-baseline gap-1">
                    {item.href ? (
                      item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          className="editorial-link text-[15px] font-normal leading-[1.45]"
                        >
                          {item.title}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="editorial-link text-[15px] font-normal leading-[1.45]"
                        >
                          {item.title}
                        </Link>
                      )
                    ) : (
                      <span className="text-[15px] font-normal leading-[1.45] text-[var(--ink-strong)]">
                        {item.title}
                      </span>
                    )}
                    {item.href && item.external ? (
                      <span
                        aria-hidden="true"
                        className="text-[12px] text-[var(--ink-subtle)]"
                      >
                        ↗
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--ink-muted)] [text-wrap:pretty]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Now section */}
      <section className="mt-16 space-y-4">
        <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[var(--ink-strong)]">
          Now
        </h2>

        {about.now[0] ? (
          <p className="[text-wrap:pretty]">{about.now[0]}</p>
        ) : null}

        {about.now[1] ? (
          <p className="[text-wrap:pretty]">
            {about.now[1]}{" "}
            <em className="font-serif text-[16px] italic text-[var(--ink-strong)]">
              {about.nowItalic}
            </em>
          </p>
        ) : null}

        {about.now.slice(2).map(paragraph => (
          <p key={paragraph} className="[text-wrap:pretty]">
            {paragraph}
          </p>
        ))}
      </section>

      {/* Connect section */}
      <section className="mt-14 space-y-3">
        <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[var(--ink-strong)]">
          Connect
        </h2>
        <p className="[text-wrap:pretty]">
          Reach me at{" "}
          <A
            href={siteConfig.social.primary.url}
            target="_blank"
            rel="noreferrer"
          >
            {primaryHandle}
          </A>
          , browse code on{" "}
          <A
            href={siteConfig.social.github.url}
            target="_blank"
            rel="noreferrer"
          >
            {siteConfig.social.github.label}
          </A>
          , follow via{" "}
          <Link href="/atom" prefetch={false} className="editorial-link">
            RSS
          </Link>
          {siteConfig.author.email ? (
            <>
              , or write to{" "}
              <A href={`mailto:${siteConfig.author.email}`}>
                {siteConfig.author.email}
              </A>
            </>
          ) : null}
          .
        </p>
      </section>
    </article>
  );
}
