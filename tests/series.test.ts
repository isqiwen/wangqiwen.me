import assert from "node:assert/strict";
import test from "node:test";
import {
  getPostsForSeries,
  getSeries,
  getSeriesContext,
  getSeriesDefinition,
  isKnownSeries,
  type SeriesPost,
} from "@/utils/series";

const posts: SeriesPost[] = [
  {
    id: "third",
    publishedAt: "2026-08-03",
    series: "futures-quant-stack",
    seriesOrder: 3,
  },
  {
    id: "first",
    publishedAt: "2026-08-01",
    series: "futures-quant-stack",
    seriesOrder: 1,
  },
  {
    id: "second",
    publishedAt: "2026-08-02",
    series: "futures-quant-stack",
    seriesOrder: 2,
  },
  {
    id: "standalone",
    publishedAt: "2026-08-04",
    series: null,
    seriesOrder: null,
  },
];

test("uses a controlled series catalog", () => {
  assert.equal(isKnownSeries("futures-quant-stack"), true);
  assert.equal(isKnownSeries("heterogeneous-ai-runtime"), true);
  assert.equal(isKnownSeries("kernels-and-compilers"), true);
  assert.equal(isKnownSeries("Futures Quant Stack"), false);
  assert.equal(
    getSeriesDefinition("futures-quant-stack")?.title,
    "Futures Quant Stack"
  );
  assert.equal(getSeriesDefinition("unknown"), null);
});

test("lists only populated series and preserves explicit reading order", () => {
  assert.deepEqual(getSeries(posts), [
    {
      slug: "futures-quant-stack",
      title: "Futures Quant Stack",
      description:
        "Designing a reproducible C++20 and Python futures research and trading stack—from immutable point-in-time data warehouses to deterministic execution.",
      count: 3,
    },
  ]);
  assert.deepEqual(
    getPostsForSeries(posts, "futures-quant-stack").map(post => post.id),
    ["first", "second", "third"]
  );
});

test("provides the current position and neighboring articles", () => {
  const context = getSeriesContext(posts[2], posts);

  assert.equal(context?.position, 2);
  assert.equal(context?.posts.length, 3);
  assert.equal(context?.previous?.id, "first");
  assert.equal(context?.next?.id, "third");
  assert.equal(getSeriesContext(posts[3], posts), null);
});
