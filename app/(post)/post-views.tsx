"use client";

import { useEffect } from "react";
import useSWR from "swr";
import { formatCount } from "@/utils/string-helper";
import { logger } from "@/utils/logger";
import { uiCopy } from "@/utils/ui-copy";

type ViewCount = { id: string; views: number | null };

const VIEWS_REFRESH_MS = 60 * 1000;
const isDevelopment = process.env.NODE_ENV === "development";

async function fetchViewCount(url: string, init?: RequestInit): Promise<ViewCount> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`Failed to load the view count: ${response.status}`);
  }
  return response.json();
}

export function PostViews({
  id,
  className = "pr-1.5",
  prefix = "",
}: {
  id: string;
  className?: string;
  prefix?: string;
}) {
  const endpoint = `/api/view?id=${encodeURIComponent(id)}`;
  // In production the POST that records the visit also returns the count,
  // so there is nothing to fetch on mount. Development records no visits.
  const { data, mutate } = useSWR<ViewCount>(
    endpoint,
    (url: string) => fetchViewCount(url),
    {
      refreshInterval: () =>
        typeof document !== "undefined" &&
        document.visibilityState === "visible"
          ? VIEWS_REFRESH_MS
          : 0,
      revalidateOnMount: isDevelopment,
      revalidateOnFocus: false,
    }
  );

  useEffect(() => {
    if (isDevelopment) return;

    let cancelled = false;
    fetchViewCount(endpoint, { method: "POST", keepalive: true })
      .then(result => {
        if (!cancelled) {
          void mutate(result, { revalidate: false });
        }
      })
      .catch(error => {
        logger.error("Failed to record page view.", error);
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint, mutate]);

  // Omitted until known and non-zero, and whenever the count is unavailable.
  if (data?.views == null || data.views <= 0) {
    return null;
  }

  return (
    <span className={`tabular-nums ${className}`.trim()} data-view-count="true">
      {prefix}
      {formatCount(data.views)} {uiCopy.post.views}
    </span>
  );
}
