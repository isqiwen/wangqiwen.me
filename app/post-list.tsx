import React from "react";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatCount } from "@/utils/string-helper";
import { uiCopy } from "@/utils/ui-copy";
import type { Post } from "@/utils/server/posts";

export type ViewCounts = Record<string, number>;

type PostListHeaderProps = {
  dateControl?: ReactNode;
  viewsControl?: ReactNode;
};

export function PostListHeader({
  dateControl,
  viewsControl,
}: PostListHeaderProps) {
  return (
    <header
      className="flex items-center text-[13px] leading-[1.43] text-[var(--ink-subtle)]"
      data-post-list-header="true"
    >
      {dateControl ?? (
        <span className="flex h-9 w-16 items-center">{uiCopy.postList.date}</span>
      )}
      <span className="grow">{uiCopy.postList.title}</span>
      {viewsControl ?? (
        <span className="flex h-9 items-center pl-4">{uiCopy.postList.views}</span>
      )}
    </header>
  );
}

// A count is shown once it is known and non-zero. Until the counts arrive,
// and whenever they are unavailable, the column stays blank.
export function PostList({
  posts,
  views = {},
}: {
  posts: Post[];
  views?: ViewCounts;
}) {
  if (posts.length === 0) {
    return (
      <div
        data-post-list="chronological"
        className="border-y border-[var(--rule)] py-10 text-[14px] text-[var(--ink-muted)]"
      >
        No published essays yet.
      </div>
    );
  }

  const yearGroups = groupPostsByYear(posts);

  return (
    <div
      data-post-list="chronological"
      className="post-list border-b border-[var(--rule)]"
    >
      {yearGroups.map((group, groupIndex) => (
        <div
          key={`${group.year}-${groupIndex}`}
          className="flex items-baseline border-t border-[var(--rule)]"
        >
          <span className="inline-block w-16 shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]">
            {group.year}
          </span>

          <ul className="min-w-0 grow">
            {group.posts.map(post => (
              <li
                key={post.id}
                className="border-t border-[var(--rule)] first:border-t-0"
              >
                <Link
                  href={`/${group.year}/${post.id}`}
                  className="post-list-item group flex items-baseline py-3.5 transition-opacity duration-150 focus-visible:outline-none"
                >
                  <span className="grow text-[15px] font-normal leading-[1.45] text-[var(--ink-strong)] decoration-[var(--link-underline)] underline-offset-4 group-hover:underline group-focus-visible:underline">
                    {post.title}
                  </span>

                  <span
                    className="pl-4 font-mono text-[13px] tabular-nums text-[var(--ink-muted)]"
                    data-post-list-views="true"
                  >
                    {views[post.id] != null && views[post.id] > 0
                      ? formatCount(views[post.id])
                      : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function groupPostsByYear(posts: Post[]) {
  const groups: Array<{ year: string; posts: Post[] }> = [];

  for (const post of posts) {
    const year = getYear(post.publishedAt);
    const current = groups[groups.length - 1];

    if (current && current.year === year) {
      current.posts.push(post);
    } else {
      groups.push({ year, posts: [post] });
    }
  }

  return groups;
}

function getYear(date: string) {
  return date.slice(0, 4);
}
