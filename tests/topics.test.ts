import assert from "node:assert/strict";
import test from "node:test";
import {
  getUnknownTopics,
  getPostsForTopic,
  getRelatedPosts,
  getTopicSlug,
  getTopics,
  isKnownTopic,
  TOPIC_DEFINITIONS,
  type TopicPost,
} from "@/utils/topics";

const posts: TopicPost[] = [
  {
    id: "first",
    publishedAt: "2026-01-01",
    series: "futures-quant-stack",
    tags: ["Quantitative Research", "Trading Systems"],
  },
  {
    id: "second",
    publishedAt: "2026-02-01",
    series: "futures-quant-stack",
    tags: ["Quantitative Research"],
  },
  {
    id: "third",
    publishedAt: "2026-03-01",
    series: null,
    tags: ["Trading Systems", "Systems & C++"],
  },
  {
    id: "fourth",
    publishedAt: "2026-04-01",
    series: null,
    tags: ["AI Runtime"],
  },
];

test("creates stable topic slugs and counts unique article tags", () => {
  assert.equal(getTopicSlug(" Systems & C++ "), "systems-and-cpp");
  assert.equal(getTopicSlug(" Quantitative Research "), "quantitative-research");
  assert.deepEqual(
    getTopics([
      ...posts,
      {
        ...posts[0],
        id: "duplicate",
        tags: ["Quantitative Research", "Quantitative Research"],
      },
    ]),
    [
      { name: "Quantitative Research", slug: "quantitative-research", count: 3 },
      { name: "Trading Systems", slug: "trading-systems", count: 2 },
      { name: "AI Runtime", slug: "ai-runtime", count: 1 },
      { name: "Systems & C++", slug: "systems-and-cpp", count: 1 },
    ]
  );
});

test("uses the predefined topic catalog", () => {
  assert.deepEqual(
    TOPIC_DEFINITIONS.map(topic => topic.name),
    [
      "AI Runtime",
      "Heterogeneous Computing",
      "Kernels & Compilers",
      "Quantitative Research",
      "Systems & C++",
      "Trading Systems",
    ]
  );
  assert.equal(isKnownTopic("AI Runtime"), true);
  assert.equal(isKnownTopic("ai runtime"), false);
  assert.deepEqual(getUnknownTopics(["AI Runtime", "Web", "Web"]), ["Web"]);
});

test("filters posts by topic and recommends only related writing outside a series", () => {
  assert.deepEqual(
    getPostsForTopic(posts, "trading-systems").map(post => post.id),
    ["first", "third"]
  );
  assert.deepEqual(
    getRelatedPosts(posts[0], posts).map(item => ({
      id: item.post.id,
      sharedTags: item.sharedTags,
    })),
    [{ id: "third", sharedTags: ["Trading Systems"] }]
  );
  assert.deepEqual(getRelatedPosts(posts[1], posts), []);
});
