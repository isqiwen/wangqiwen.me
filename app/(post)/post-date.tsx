"use client";

import React from "react";
import { formatUpdatedDate } from "@/utils/article-dates";

const RELATIVE_FORMATTER = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

const TIME_DIVISIONS: Array<{
  amount: number;
  unit: Intl.RelativeTimeFormatUnit;
}> = [
  { amount: 60, unit: "second" },
  { amount: 60, unit: "minute" },
  { amount: 24, unit: "hour" },
  { amount: 30, unit: "day" },
  { amount: 12, unit: "month" },
  { amount: Number.POSITIVE_INFINITY, unit: "year" },
];

function formatRelativeDate(isoDate: string): string {
  const timestamp = Date.parse(
    /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? `${isoDate}T00:00:00Z` : isoDate
  );
  if (Number.isNaN(timestamp)) {
    return "";
  }

  let duration = (timestamp - Date.now()) / 1000;
  for (const division of TIME_DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return RELATIVE_FORMATTER.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }

  return "";
}

export function PostDate({
  post,
}: {
  post: { date: string; publishedAt: string; updatedAt: string | null };
}) {
  const relative = formatRelativeDate(post.publishedAt);

  return (
    <>
      <time dateTime={post.publishedAt}>{post.date}</time>
      {relative ? ` (${relative})` : null}
      {post.updatedAt ? (
        <>
          <span className="mx-2" aria-hidden="true">
            |
          </span>
          <time dateTime={post.updatedAt}>
            Updated {formatUpdatedDate(post.updatedAt)}
          </time>
        </>
      ) : null}
    </>
  );
}
