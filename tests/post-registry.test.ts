import assert from "node:assert/strict";
import test from "node:test";
import { createPostRegistrySource } from "@/utils/shared/post-registry";

const posts = [
  { year: "2025", slug: "published-post", status: "published" },
  { year: "2026", slug: "draft-post", status: "draft" },
  { year: "2026", slug: "archived-post", status: "archived" },
];

test("build registry imports only published articles when requested", () => {
  const source = createPostRegistrySource(posts, { publishedOnly: true });

  assert.match(source, /published-post\/article\.mdx/);
  assert.doesNotMatch(source, /draft-post\/article\.mdx/);
  assert.doesNotMatch(source, /archived-post\/article\.mdx/);
});

test("local registry includes all lifecycle states for local dev previews", () => {
  const source = createPostRegistrySource(posts);

  assert.match(source, /published-post\/article\.mdx/);
  assert.match(source, /draft-post\/article\.mdx/);
  assert.match(source, /archived-post\/article\.mdx/);
});
